import { PrismaClient, Role, TeacherCategory } from '@prisma/client'
import bcrypt from 'bcryptjs'
import argon2 from 'argon2'

const prisma = new PrismaClient()

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com'
  const adminPass = process.env.SEED_ADMIN_PASSWORD || 'Admin123!'

  const password_hash = await bcrypt.hash(adminPass, 10)

  const user = await prisma.user.upsert({
    where: { email: adminEmail },
    create: {
      email: adminEmail,
      password_hash,
      name: 'Super Admin',
      profile: {
        create: {
          role: Role.super_admin,
          display_name: 'Super Admin',
        },
      },
    },
    update: {},
    include: { profile: true },
  })

  // Create Admin TU user
  const tuEmail = process.env.SEED_TU_EMAIL || 'tu@example.com'
  const tuPass = process.env.SEED_TU_PASSWORD || 'TuAdmin123!'
  const tu_hash = await bcrypt.hash(tuPass, 10)
  await prisma.user.upsert({
    where: { email: tuEmail },
    create: {
      email: tuEmail,
      password_hash: tu_hash,
      name: 'Admin TU',
      profile: { create: { role: Role.admin_tu, display_name: 'Admin TU' } },
    },
    update: {},
  })

  // Create sample Teacher (GTT)
  const teacherPinHash = await argon2.hash('123456')
  const teacher = await prisma.teacher.upsert({
    where: { nip: '1987654321' },
    create: {
      nip: '1987654321',
      pin_hash: teacherPinHash,
      category: TeacherCategory.GTT,
      active: true,
    },
    update: {},
  })

  // Attendance rules: Global default Mon-Thu 07:30/15:15, Fri 07:30/11:25
  const days = [1,2,3,4,5]
  for (const d of days) {
    await prisma.attendanceRule.upsert({
      where: { id: `global-${d}` },
      update: {},
      create: {
        id: `global-${d}`,
        type: 'GLOBAL',
        day_of_week: d,
        masuk_at: '07:30',
        pulang_at: d === 5 ? '11:25' : '15:15',
        tolerance_min: 10,
      },
    })
  }

  // CMS minimal content
  await prisma.cmsSection.upsert({
    where: { key: 'hero' },
    update: {},
    create: {
      key: 'hero',
      title: 'SMKS Muhammadiyah Satui',
      content: 'Absensi Guru yang cepat, aman, dan akurat.',
      order: 0,
    },
  })

  console.log('Seeded:', { user: user.email, teacher: teacher.nip })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
}).finally(async () => {
  await prisma.$disconnect()
})
