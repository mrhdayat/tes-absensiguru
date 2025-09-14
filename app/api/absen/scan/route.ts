import { NextRequest, NextResponse } from 'next/server'
import { scanSchema } from '@/lib/validation'
import { prisma } from '@/lib/prisma'
import argon2 from 'argon2'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { dayOfWeekMonToFri, nowTz, parseHHmm, toDateKey, isFriday } from '@/lib/time'
import { checkAndIncrementRateLimit } from '@/lib/rateLimit'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const parsed = scanSchema.safeParse(body)
    if (!parsed.success) return json({ error: 'INVALID_BODY', issues: parsed.error.flatten() }, 400)
    const { auth_mode, nip, pin } = parsed.data

    const session = await getServerSession(authOptions)
    let teacher = null as null | { id: string, category: 'GTT' | 'HONORER', nip: string }
    let userId: string | null = null

    if (auth_mode === 'session') {
      if (!session) return json({ error: 'NO_SESSION' }, 401)
      const tid = (session.user as any)?.teacherId as string | undefined
      if (!tid) return json({ error: 'NOT_A_TEACHER' }, 403)
      const t = await prisma.teacher.findUnique({ where: { id: tid } })
      if (!t) return json({ error: 'TEACHER_NOT_FOUND' }, 404)
      teacher = { id: t.id, category: t.category, nip: t.nip }
      userId = (session.user as any)?.id || null
    } else {
      if (!nip || !pin) return json({ error: 'NIP_PIN_REQUIRED' }, 400)
      const t = await prisma.teacher.findUnique({ where: { nip } })
      if (!t) return json({ error: 'INVALID_CREDENTIALS' }, 401)
      const ok = await argon2.verify(t.pin_hash, pin)
      if (!ok) return json({ error: 'INVALID_CREDENTIALS' }, 401)
      teacher = { id: t.id, category: t.category, nip: t.nip }
    }

    const key = teacher ? `scan:${teacher.id}` : `ip:${req.headers.get('x-forwarded-for') || req.ip || 'unknown'}`
    const rl = await checkAndIncrementRateLimit(key, 1, 60)
    if (!rl.allowed) return json({ error: 'RATE_LIMIT', retry_after: 60 }, 429)

    const now = nowTz()
    const dateKey = toDateKey(now)

    // Holiday check
    const holiday = await prisma.calendarHoliday.findUnique({ where: { date: dateKey } })
    if (holiday?.is_school_closed) {
      return json({ status: 'HOLIDAY', holiday: { name: holiday.name, scope: holiday.scope } })
    }

    // Rules
    const dow = dayOfWeekMonToFri(now)
    const rule = await prisma.attendanceRule.findFirst({ where: { day_of_week: dow, type: 'GLOBAL' } })
    const masukAt = rule?.masuk_at || '07:30'
    const pulangAt = isFriday(now) ? (rule?.pulang_at || '11:25') : (rule?.pulang_at || '15:15')
    const tol = rule?.tolerance_min ?? 10
    const masukDeadline = parseHHmm(masukAt, now).add(tol, 'minute')
    const pulangStart = parseHHmm(pulangAt, now)

    // Honorer schedule window
    let scheduleStart = null as any
    let scheduleEnd = null as any
    let sched: { start_time: string; end_time: string; tolerance_min: number } | null = null
    if (teacher?.category === 'HONORER') {
      const s = await prisma.teachingSchedule.findFirst({ where: { teacherId: teacher.id, day_of_week: dow } })
      if (!s) return json({ error: 'NO_SCHEDULE' }, 400)
      sched = { start_time: s.start_time, end_time: s.end_time, tolerance_min: s.tolerance_min }
      const tmin = s.tolerance_min ?? tol
      scheduleStart = parseHHmm(s.start_time, now).subtract(tmin, 'minute')
      scheduleEnd = parseHHmm(s.end_time, now)
    }

    // Upsert attendance record
    const existing = await prisma.attendance.findUnique({ where: { teacherId_date: { teacherId: teacher!.id, date: dateKey } } })

    // double-scan guard
    if (existing?.time_in && existing?.time_out) {
      return json({ error: 'BLOCKED_DUP', detail: 'Sudah SCAN_IN & SCAN_OUT' }, 409)
    }

    const nowDate = now.toDate()
    let action: 'SCAN_IN' | 'SCAN_OUT' | 'OUT_OF_WINDOW' = 'OUT_OF_WINDOW'
    let late = false

    if (!existing?.time_in) {
      // SCAN_IN window
      if (teacher?.category === 'GTT') {
        if (now.isBefore(masukDeadline) || now.isSame(masukDeadline)) {
          action = 'SCAN_IN'
          late = now.isAfter(parseHHmm(masukAt, now).add((rule?.tolerance_min ?? 10), 'minute'))
        }
      } else if (sched) {
        // HONORER
        if (now.isAfter(scheduleStart) && now.isBefore(scheduleEnd)) {
          action = 'SCAN_IN'
          late = now.isAfter(parseHHmm(sched.start_time, now).add(sched.tolerance_min ?? tol, 'minute'))
        }
      }
      if (action === 'SCAN_IN') {
        const att = existing ? await prisma.attendance.update({ where: { id: existing.id }, data: { time_in: nowDate, status: 'HADIR', late } }) : await prisma.attendance.create({ data: { teacherId: teacher!.id, date: dateKey, time_in: nowDate, status: 'HADIR', source: 'scan', late } })
        await prisma.attendanceLog.create({ data: { attendanceId: att.id, teacherId: teacher!.id, event: 'SCAN_IN', note: 'QR/NIP+PIN' } })
        if (userId) await prisma.userActivityLog.create({ data: { userId, action: 'SCAN_IN', meta: { teacherId: teacher!.id } } })
        return json({ ok: true, status: 'SCAN_IN', late })
      }
    } else if (!existing.time_out) {
      // SCAN_OUT window
      if (teacher?.category === 'GTT') {
        if (now.isAfter(pulangStart) || now.isSame(pulangStart)) action = 'SCAN_OUT'
      } else {
        if (now.isAfter(scheduleEnd) || now.isSame(scheduleEnd)) action = 'SCAN_OUT'
      }
      if (action === 'SCAN_OUT') {
        const att = await prisma.attendance.update({ where: { id: existing.id }, data: { time_out: nowDate } })
        await prisma.attendanceLog.create({ data: { attendanceId: att.id, teacherId: teacher!.id, event: 'SCAN_OUT' } })
        if (userId) await prisma.userActivityLog.create({ data: { userId, action: 'SCAN_OUT', meta: { teacherId: teacher!.id } } })
        return json({ ok: true, status: 'SCAN_OUT' })
      }
    }

    return json({ error: 'OUT_OF_WINDOW' }, 400)
  } catch (e) {
    console.error(e)
    return json({ error: 'INTERNAL' }, 500)
  }
}
