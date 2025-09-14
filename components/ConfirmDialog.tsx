"use client"
import { useState } from 'react'

export function ConfirmDialog({ trigger, title, message, onConfirm }: { trigger: React.ReactNode, title: string, message: string, onConfirm: ()=>Promise<void>|void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <span onClick={()=>setOpen(true)}>{trigger}</span>
      {open && (
        <div role="dialog" aria-modal className="fixed inset-0 z-50 grid place-items-center bg-black/40">
          <div className="w-full max-w-sm rounded-lg bg-white p-4 shadow-lg">
            <h3 className="text-lg font-semibold">{title}</h3>
            <p className="mt-2 text-sm text-slate-600">{message}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button className="btn-ghost" onClick={()=>setOpen(false)}>Batal</button>
              <button className="btn-primary" onClick={async ()=>{ await onConfirm(); setOpen(false) }}>Ya</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
