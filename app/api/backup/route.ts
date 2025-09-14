import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import path from 'path'
import fs from 'fs'

function json(data: any, status = 200) { return NextResponse.json(data, { status }) }

export async function POST() {
  const outDir = path.join(process.cwd(), 'public', 'backups')
  fs.mkdirSync(outDir, { recursive: true })
  const ts = new Date().toISOString().replace(/[:.]/g, '-')

  const tables = {
    users: await prisma.user.findMany(),
    profiles: await prisma.profile.findMany(),
    teachers: await prisma.teacher.findMany(),
    attendance: await prisma.attendance.findMany(),
    attendance_logs: await prisma.attendanceLog.findMany(),
    user_activity_logs: await prisma.userActivityLog.findMany(),
    export_logs: await prisma.exportLog.findMany(),
    teaching_schedules: await prisma.teachingSchedule.findMany(),
    attendance_rules: await prisma.attendanceRule.findMany(),
    cms_sections: await prisma.cmsSection.findMany(),
    cms_blocks: await prisma.cmsBlock.findMany(),
    calendar_holidays: await prisma.calendarHoliday.findMany(),
  }

  const file = path.join(outDir, `backup-${ts}.json`)
  fs.writeFileSync(file, JSON.stringify(tables))
  return json({ ok: true, url: `/backups/${path.basename(file)}` })
}
