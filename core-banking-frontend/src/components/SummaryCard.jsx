function SummaryCard({ label, value, icon: Icon, tint }) {
  const tints = {
    blue:   { chip: 'bg-primary/10', icon: 'text-primary' },
    green:  { chip: 'bg-success-bg', icon: 'text-success' },
    amber:  { chip: 'bg-warning-bg', icon: 'text-warning' },
    red:    { chip: 'bg-danger-bg', icon: 'text-danger' },
  }
  const t = tints[tint] || tints.blue

  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`icon-chip ${t.chip}`}>
        <Icon size={20} className={t.icon} />
      </div>
      <div>
        <p className="text-xs text-text-muted font-medium mb-0.5">{label}</p>
        <p className="text-xl font-heading font-bold text-text">{value}</p>
      </div>
    </div>
  )
}

export default SummaryCard