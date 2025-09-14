import { NextRequest, NextResponse } from 'next/server'
import { exportSchema } from '@/lib/validation'
import { prisma } from '@/lib/prisma'
import path from 'path'
import fs from 'fs'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  const parsed = exportSchema.safeParse(body)
  if (!parsed.success) return json({ error: 'INVALID_BODY', issues: parsed.error.flatten() }, 400)
  const { date, range, teacher_id } = parsed.data

  const outDir = path.join(process.cwd(), 'public', 'exports')
  fs.mkdirSync(outDir, { recursive: true })
  const filename = `rekap-${range}-${date}${teacher_id?`-${teacher_id}`:''}.xlsx`
  const outPath = path.join(outDir, filename)

  const XLSX = await import('xlsx')
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet([
    ['Rekap Absensi', ''],
    ['Range', range],
    ['Tanggal', date],
    ['Guru', teacher_id || 'Semua'],
  ])
  XLSX.utils.book_append_sheet(wb, ws, 'Rekap')
  XLSX.writeFile(wb, outPath)

  return json({ ok: true, url: `/exports/${filename}` })
}
