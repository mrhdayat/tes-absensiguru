"use client"
import { useMemo } from 'react'

type Row = Record<string, any>

export function DataTable({ rows, columns }: { rows: Row[], columns: { key: string, header: string }[] }) {
  const cols = useMemo(()=>columns, [columns])
  return (
    <div className="overflow-auto rounded-lg border">
      <table className="min-w-full text-sm">
        <thead className="bg-slate-50">
          <tr>{cols.map(c => <th key={c.key} className="text-left px-3 py-2 font-medium">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr><td className="px-3 py-3 text-slate-500" colSpan={cols.length}>Tidak ada data</td></tr>
          )}
          {rows.map((r, i) => (
            <tr key={i} className="border-t hover:bg-slate-50">
              {cols.map(c => <td key={c.key} className="px-3 py-2">{String(r[c.key] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
