// Graphiques légers sans librairie externe

// Histogramme des moyennes par classe
export function BarChart({ data, title }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data.map(d => d.value || 0), 20)

  return (
    <div className="card animate-slide-up">
      <h3 className="font-display text-base text-ink-800 mb-4">{title}</h3>
      <div className="flex items-end gap-3 h-32">
        {data.map((d, i) => {
          const pct = max > 0 ? (d.value / max) * 100 : 0
          const colors = ['bg-ink-400', 'bg-amber-400', 'bg-sage-400', 'bg-rose-400', 'bg-blue-400']
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-mono font-semibold text-ink-600">
                {d.value ? d.value.toFixed(1) : '—'}
              </span>
              <div className="w-full flex items-end" style={{ height: '80px' }}>
                <div
                  className={`w-full rounded-t-lg ${colors[i % colors.length]} transition-all duration-700`}
                  style={{ height: `${pct}%`, minHeight: d.value ? '4px' : '0' }}
                />
              </div>
              <span className="text-[10px] text-ink-400 text-center leading-tight">{d.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// Camembert simple
export function DonutChart({ data, title }) {
  if (!data || data.length === 0) return null
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null

  const colors = ['#6070f0', '#f59e0b', '#3a9660', '#f43f5e']
  let offset = 0
  const segments = data.map((d, i) => {
    const pct = (d.value / total) * 100
    const seg = { ...d, pct, offset, color: colors[i % colors.length] }
    offset += pct
    return seg
  })

  const circumference = 2 * Math.PI * 40
  let strokeOffset = 0

  return (
    <div className="card animate-slide-up">
      <h3 className="font-display text-base text-ink-800 mb-4">{title}</h3>
      <div className="flex items-center gap-6">
        <svg width="100" height="100" viewBox="0 0 100 100" className="flex-shrink-0">
          <circle cx="50" cy="50" r="40" fill="none" stroke="#f0f4ff" strokeWidth="16" />
          {segments.map((seg, i) => {
            const dashArray = (seg.pct / 100) * circumference
            const dashOffset = -(strokeOffset / 100) * circumference
            strokeOffset += seg.pct
            return (
              <circle key={i} cx="50" cy="50" r="40" fill="none"
                stroke={seg.color} strokeWidth="16"
                strokeDasharray={`${dashArray} ${circumference}`}
                strokeDashoffset={dashOffset + circumference * 0.25}
                style={{ transformOrigin: '50px 50px', transform: 'rotate(-90deg)' }}
              />
            )
          })}
          <text x="50" y="54" textAnchor="middle" className="text-xs font-bold" fill="#2d3381" fontSize="14" fontWeight="bold">{total}</text>
        </svg>
        <div className="space-y-2 flex-1">
          {segments.map((seg, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: seg.color }} />
                <span className="text-xs text-ink-600">{seg.label}</span>
              </div>
              <span className="text-xs font-mono font-semibold text-ink-800">{seg.value} <span className="text-ink-400">({seg.pct.toFixed(0)}%)</span></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
