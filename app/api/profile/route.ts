import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return json({ error: 'UNAUTHORIZED' }, 401)
  const user = await prisma.user.findUnique({ where: { id: (session.user as any).id }, include: { profile: true, teacher: true } })
  return json({ user })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return json({ error: 'UNAUTHORIZED' }, 401)
  const { display_name, avatar_url } = await req.json()
  await prisma.profile.upsert({ where: { userId: (session.user as any).id }, create: { userId: (session.user as any).id, role: 'guru', display_name: display_name || '' }, update: { display_name, avatar_url } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'PROFILE_UPDATE', meta: {} } })
  return json({ ok: true })
}
