import type { NextApiRequest, NextApiResponse } from 'next'
import formidable, { File } from 'formidable'
import fs from 'fs'
import path from 'path'

export const config = { api: { bodyParser: false } }

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'METHOD_NOT_ALLOWED' })
  const form = formidable({ multiples: false, maxFiles: 1, maxFileSize: 2 * 1024 * 1024, filter: (p) => /\.(png|jpg|jpeg|webp|svg)$/i.test(p.originalFilename || '') })
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  fs.mkdirSync(uploadsDir, { recursive: true })
  form.parse(req, (err, fields, files) => {
    if (err) return res.status(400).json({ error: 'UPLOAD_ERROR', detail: err.message })
    const f = files.file as File | undefined
    if (!f) return res.status(400).json({ error: 'NO_FILE' })
    const filename = `${Date.now()}-${(f.originalFilename || 'upload').replace(/[^a-zA-Z0-9_.-]/g, '')}`
    const dest = path.join(uploadsDir, filename)
    fs.copyFileSync(f.filepath, dest)
    return res.status(200).json({ ok: true, url: `/uploads/${filename}` })
  })
}
