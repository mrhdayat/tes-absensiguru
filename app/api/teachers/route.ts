import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import argon2 from 'argon2'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertTUorSA(role?: string) { return role === 'admin_tu' || role === 'super_admin' }

export async function GET() {
  const teachers = await prisma.teacher.findMany({ include: { user: { include: { profile: true } } } })
  return json({ teachers })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { nip, pin, category, active } = await req.json()
  if (!nip || !pin || !category) return json({ error: 'INVALID_BODY' }, 400)
  const pin_hash = await argon2.hash(pin)
  const t = await prisma.teacher.create({ data: { nip, pin_hash, category, active: active ?? true } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'TEACHER_CREATE', meta: { id: t.id } } })
  return json({ ok: true, teacher: t })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, pin, category, active } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  const data: any = {}
  if (pin) data.pin_hash = await argon2.hash(pin)
  if (category) data.category = category
  if (typeof active === 'boolean') data.active = active
  await prisma.teacher.update({ where: { id }, data })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'TEACHER_UPDATE', meta: { id } } })
  return json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertTUorSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  await prisma.teacher.delete({ where: { id } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'TEACHER_DELETE', meta: { id } } })
  return json({ ok: true })
}
