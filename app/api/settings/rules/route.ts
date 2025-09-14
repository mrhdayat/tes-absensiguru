import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }
function assertSA(role?: string) { return role === 'super_admin' }

export async function GET() {
  const rules = await prisma.attendanceRule.findMany({})
  return json({ rules })
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const data = await req.json()
  const r = await prisma.attendanceRule.create({ data })
  return json({ ok: true, rule: r })
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id, ...data } = await req.json()
  await prisma.attendanceRule.update({ where: { id }, data })
  return json({ ok: true })
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !assertSA((session.user as any)?.role)) return json({ error: 'FORBIDDEN' }, 403)
  const { id } = await req.json()
  await prisma.attendanceRule.delete({ where: { id } })
  return json({ ok: true })
}
