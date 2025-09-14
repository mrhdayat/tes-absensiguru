import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertSA(role?: string) { return role === 'super_admin' }

export async function GET() {
  const items = await prisma.calendarHoliday.findMany({ orderBy: { date: 'asc' } })
  return json({ holidays: items })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const data = await req.json()
  const h = await prisma.calendarHoliday.create({ data: { ...data, date: new Date(data.date) } })
  return json({ ok: true, holiday: h })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { date, ...data } = await req.json()
  await prisma.calendarHoliday.update({ where: { date: new Date(date) }, data })
  return json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { date } = await req.json()
  await prisma.calendarHoliday.delete({ where: { date: new Date(date) } })
  return json({ ok: true })
}
