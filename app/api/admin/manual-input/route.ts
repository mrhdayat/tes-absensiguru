import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { manualInputSchema } from '@/lib/validation'
import { prisma } from '@/lib/prisma'
import { toDateKey, parseHHmm, nowTz } from '@/lib/time'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return json({ error: 'UNAUTHORIZED' }, 401)
  const role = (session.user as any)?.role
  if (role !== 'super_admin' && role !== 'admin_tu') return json({ error: 'FORBIDDEN' }, 403)

  const body = await req.json().catch(() => ({}))
  const parsed = manualInputSchema.safeParse(body)
  if (!parsed.success) return json({ error: 'INVALID_BODY', issues: parsed.error.flatten() }, 400)
  const { teacher_id, date, time, status, comment, force } = parsed.data

  const dateKey = toDateKey(nowTz(date))

  // Holiday rules
  const holiday = await prisma.calendarHoliday.findUnique({ where: { date: dateKey } })
  if (holiday?.is_school_closed && status !== 'LIBUR' && !force) {
    return json({ error: 'HOLIDAY_ONLY', detail: 'Hanya LIBUR yang diizinkan saat tanggal libur sekolah' }, 400)
  }

  const existing = await prisma.attendance.findUnique({ where: { teacherId_date: { teacherId: teacher_id, date: dateKey } } })
  const data: any = { teacherId: teacher_id, date: dateKey, status, source: 'manual', late: false, edited_by: (session.user as any).id }
  if (time) {
    const t = parseHHmm(time, nowTz(date)).toDate()
    if (!existing?.time_in) data.time_in = t
    else data.time_out = t
  }
  const att = existing ? await prisma.attendance.update({ where: { id: existing.id }, data }) : await prisma.attendance.create({ data })
  await prisma.attendanceLog.create({ data: { attendanceId: att.id, teacherId: teacher_id, event: 'MANUAL_SET', note: comment } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'MANUAL_INPUT', meta: { teacher_id, date, time, status } } })
  return json({ ok: true })
}
