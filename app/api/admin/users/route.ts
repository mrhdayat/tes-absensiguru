import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertAdmin(role?: string) { return role === 'super_admin' }

export async function GET() {
  const users = await prisma.user.findMany({ include: { profile: true, teacher: true } })
  return json({ users })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertAdmin((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const body = await req.json().catch(()=>({}))
  const { email, name, password, role } = body
  if (!email || !password || !name || !role) return json({ error: 'INVALID_BODY' }, 400)
  const password_hash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { email, name, password_hash, profile: { create: { role, display_name: name } } } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'ADMIN_CREATE_USER', meta: { userId: user.id, email } } })
  return json({ ok: true, user })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertAdmin((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, name, role, password } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  const data: any = {}
  if (name) data.name = name
  if (password) data.password_hash = await bcrypt.hash(password, 10)
  const user = await prisma.user.update({ where: { id }, data })
  if (role) {
    await prisma.profile.upsert({ where: { userId: id }, update: { role }, create: { userId: id, role, display_name: user.name } })
  }
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'ADMIN_UPDATE_USER', meta: { id } } })
  return json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertAdmin((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  if (!id) return json({ error: 'INVALID_BODY' }, 400)
  await prisma.user.delete({ where: { id } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'ADMIN_DELETE_USER', meta: { id } } })
  return json({ ok: true })
}
