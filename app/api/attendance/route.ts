import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return json({ error: 'UNAUTHORIZED' }, 401)
  const role = (session.user as any)?.role
  const teacherId = (session.user as any)?.teacherId
  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date') || undefined
  const status = searchParams.get('status') || undefined
  const where: any = {}
  if (date) where.date = new Date(date)
  if (status) where.status = status
  if (role === 'guru') where.teacherId = teacherId
  const items = await prisma.attendance.findMany({ where, take: 200, orderBy: { date: 'desc' }, include: { teacher: true } })
  return json({ items })
}
