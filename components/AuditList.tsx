export function AuditList({ items }: { items: { action: string, at: string, meta?: any }[] }) {
  return (
    <ul className="space-y-2">
      {items.map((it, i) => (
        <li key={i} className="rounded border p-3">
          <div className="text-sm">{it.action}</div>
          <div className="text-xs text-slate-500">{it.at}</div>
        </li>
      ))}
    </ul>
  )
}
