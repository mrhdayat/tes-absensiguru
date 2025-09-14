"use client"
import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader, IScannerControls } from '@zxing/browser'

export default function ScanPage() {
  const [result, setResult] = useState<string>('')
  const [mode, setMode] = useState<'session'|'nip_pin'>('session')
  const nipRef = useRef<HTMLInputElement>(null)
  const pinRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string>('')
  const videoRef = useRef<HTMLVideoElement>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [deviceId, setDeviceId] = useState<string | undefined>(undefined)
  const controlsRef = useRef<IScannerControls | null>(null)

  const onScan = async (value?: string | null) => {
    if (!value) return
    setResult(value)
    // optional: parse QR value as NIP:PIN
    const [nip, pin] = value.split(':')
    await submit('nip_pin', nip, pin)
  }

  const submit = async (auth_mode: 'session'|'nip_pin', nip?: string, pin?: string) => {
    setStatus('Memproses...')
    const res = await fetch('/api/absen/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ auth_mode, nip, pin }) })
    const data = await res.json()
    if (res.ok) setStatus(`Sukses: ${data.status}`)
    else setStatus(`Gagal: ${data.error}`)
  }

  useEffect(() => {
    let reader: BrowserMultiFormatReader | null = new BrowserMultiFormatReader()
    async function start() {
      try {
        const list = await BrowserMultiFormatReader.listVideoInputDevices()
        setDevices(list)
        const preferred = list.find(d => /back|rear|environment/i.test(d.label))?.deviceId || list[0]?.deviceId
        const chosen = deviceId || preferred
        if (!videoRef.current || !chosen || !reader) return
        const controls = await reader.decodeFromVideoDevice(chosen, videoRef.current, (res, err, c) => {
          if (res?.getText()) {
            setResult(res.getText())
            submit('nip_pin', ...res.getText().split(':'))
          }
        })
        controlsRef.current = controls
      } catch (e) {
        console.error(e)
      }
    }
    start()
    return () => { controlsRef.current?.stop(); controlsRef.current = null; reader?.stopContinuousDecode(); reader = null }
  }, [deviceId])

  return (
    <main className="container-page py-8" id="content">
      <h1 className="text-2xl font-semibold">Scan QR / NIP + PIN</h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          <div className="rounded-lg border p-3">
            <video ref={videoRef} className="w-full aspect-[4/3] bg-black" muted playsInline />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm">Kamera</label>
            <select className="select select-bordered" value={deviceId} onChange={e=>setDeviceId(e.target.value)}>
              {devices.map(d => <option key={d.deviceId} value={d.deviceId}>{d.label || d.deviceId}</option>)}
            </select>
          </div>
          <p className="text-sm text-slate-500">Hasil: {result || '-'}</p>
        </div>
        <form className="space-y-3" onSubmit={(e)=>{ e.preventDefault(); submit('nip_pin', nipRef.current?.value, pinRef.current?.value) }}>
          <div>
            <label className="text-sm">NIP</label>
            <input ref={nipRef} className="mt-1 w-full rounded-md border px-3 py-2" />
          </div>
          <div>
            <label className="text-sm">PIN</label>
            <input ref={pinRef} type="password" className="mt-1 w-full rounded-md border px-3 py-2" />
          </div>
          <div className="flex gap-2">
            <button className="btn-primary" type="submit">Kirim</button>
            <button className="btn-ghost" type="button" onClick={()=>submit('session')}>Gunakan Session</button>
          </div>
          <p className="text-sm">Status: {status}</p>
        </form>
      </div>
      <div className="mt-4 text-sm text-slate-600">Jam Masuk ≤ 07:30; Pulang Sen–Kamis ≥ 15:15; Jumat ≥ 11:25. Toleransi sesuai aturan.</div>
    </main>
  )
}
