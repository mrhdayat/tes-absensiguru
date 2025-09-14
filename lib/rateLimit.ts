import { prisma } from './prisma'

export async function checkAndIncrementRateLimit(key: string, max = 1, windowSeconds = 60) {
  const now = new Date()
  const windowStart = new Date(now.getTime() - windowSeconds * 1000)
  const record = await prisma.rateLimit.findFirst({ where: { key } })
  if (!record) {
    await prisma.rateLimit.create({ data: { key, count: 1, window_start: now } })
    return { allowed: true, remaining: max - 1 }
  }
  // If window passed, reset
  if (record.window_start < windowStart) {
    await prisma.rateLimit.update({ where: { id: record.id }, data: { count: 1, window_start: now } })
    return { allowed: true, remaining: max - 1 }
  }
  if (record.count >= max) {
    return { allowed: false, remaining: 0 }
  }
  await prisma.rateLimit.update({ where: { id: record.id }, data: { count: { increment: 1 } } })
  return { allowed: true, remaining: Math.max(0, max - (record.count + 1)) }
}
