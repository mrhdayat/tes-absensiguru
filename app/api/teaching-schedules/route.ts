import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertTUorSA(role?: string) { return role === 'admin_tu' || role === 'super_admin' }

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const teacherId = searchParams.get('teacherId') || undefined
  const schedules = await prisma.teachingSchedule.findMany({ where: { teacherId: teacherId || undefined } })
  return json({ schedules })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { teacherId, day_of_week, start_time, end_time, tolerance_min } = await req.json()
  if (!teacherId || !day_of_week || !start_time || !end_time) return json({ error: 'INVALID_BODY' }, 400)
  const s = await prisma.teachingSchedule.create({ data: { teacherId, day_of_week, start_time, end_time, tolerance_min: tolerance_min ?? 5 } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'SCHEDULE_CREATE', meta: { id: s.id } } })
  return json({ ok: true, schedule: s })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, ...data } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  await prisma.teachingSchedule.update({ where: { id }, data })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'SCHEDULE_UPDATE', meta: { id } } })
  return json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  await prisma.teachingSchedule.delete({ where: { id } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'SCHEDULE_DELETE', meta: { id } } })
  return json({ ok: true })
}
