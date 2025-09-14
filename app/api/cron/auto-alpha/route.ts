import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { nowTz, toDateKey, isFriday } from '@/lib/time'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function POST() {
  const now = nowTz()
  const dateKey = toDateKey(now)

  const holiday = await prisma.calendarHoliday.findUnique({ where: { date: dateKey } })
  if (holiday?.is_school_closed) return json({ skipped: true, reason: 'HOLIDAY' })

  const teachers = await prisma.teacher.findMany({ where: { active: true } })
  let affected = 0

  for (const t of teachers) {
    const att = await prisma.attendance.findUnique({ where: { teacherId_date: { teacherId: t.id, date: dateKey } } })
    if (!att) {
      // Friday: only if no record at all
      if (isFriday(now)) {
        // still applies: no record at all
        await prisma.attendance.create({ data: { teacherId: t.id, date: dateKey, status: 'ALFA', source: 'manual' } })
        affected++
      } else {
        await prisma.attendance.create({ data: { teacherId: t.id, date: dateKey, status: 'ALFA', source: 'manual' } })
        affected++
      }
    }
  }

  return json({ ok: true, affected })
}
