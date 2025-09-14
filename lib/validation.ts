import { z } from 'zod'

export const scanSchema = z.object({
  auth_mode: z.enum(['session', 'nip_pin']),
  nip: z.string().optional(),
  pin: z.string().optional(),
})

export const manualInputSchema = z.object({
  teacher_id: z.string(),
  date: z.string(), // ISO date
  time: z.string().optional(), // HH:mm
  status: z.enum(['HADIR','IZIN','SAKIT','ALFA','LIBUR']),
  comment: z.string().min(3),
  force: z.boolean().optional(),
})

export const exportSchema = z.object({
  range: z.enum(['daily','weekly','monthly']),
  date: z.string(),
  teacher_id: z.string().optional(),
})
