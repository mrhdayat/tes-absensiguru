import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertSA(role?: string) { return role === 'super_admin' }

export async function GET() {
  const list = await prisma.cmsSection.findMany({ orderBy: { order: 'asc' } })
  return json({ sections: list })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { key, title, content, order } = await req.json()
  const sec = await prisma.cmsSection.create({ data: { key, title, content, order: order ?? 0 } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_SECTION_CREATE', meta: { id: sec.id } } })
  return json({ ok: true, section: sec })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, ...data } = await req.json()
  const sec = await prisma.cmsSection.update({ where: { id }, data })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_SECTION_UPDATE', meta: { id } } })
  return json({ ok: true, section: sec })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  await prisma.cmsSection.delete({ where: { id } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_SECTION_DELETE', meta: { id } } })
  return json({ ok: true })
}
