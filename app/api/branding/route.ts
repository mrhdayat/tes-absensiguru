import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertSA(role?: string) { return role === 'super_admin' }

export async function GET() {
  const sec = await prisma.cmsSection.findUnique({ where: { key: 'branding' } })
  return json({ branding: sec?.content ? JSON.parse(sec.content) : {} })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { title, colors, logoUrl, faviconUrl } = await req.json()
  const payload = { title, colors, logoUrl, faviconUrl }
  const sec = await prisma.cmsSection.upsert({
    where: { key: 'branding' },
    update: { content: JSON.stringify(payload) },
    create: { key: 'branding', title: 'Branding', content: JSON.stringify(payload), order: 0 },
  })
  return json({ ok: true, branding: payload })
}
