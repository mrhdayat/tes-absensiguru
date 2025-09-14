export function StatCard({ title, value, hint }: { title: string, value: string | number, hint?: string }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="text-sm text-slate-500">{title}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
      {hint && <div className="text-xs text-slate-500 mt-1">{hint}</div>}
    </div>
  )
}
