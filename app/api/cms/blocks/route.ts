import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertSA(role?: string) { return role === 'super_admin' }

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sectionId = searchParams.get('sectionId') || undefined
  const blocks = await prisma.cmsBlock.findMany({ where: { sectionId: sectionId || undefined } })
  return json({ blocks })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { sectionId, key, content } = await req.json()
  const b = await prisma.cmsBlock.create({ data: { sectionId, key, content } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_BLOCK_CREATE', meta: { id: b.id } } })
  return json({ ok: true, block: b })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, content, key } = await req.json()
  const b = await prisma.cmsBlock.update({ where: { id }, data: { content, key } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_BLOCK_UPDATE', meta: { id } } })
  return json({ ok: true, block: b })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  await prisma.cmsBlock.delete({ where: { id } })
  await prisma.userActivityLog.create({ data: { userId: (session.user as any).id, action: 'CMS_BLOCK_DELETE', meta: { id } } })
  return json({ ok: true })
}
