export default function StatusBadge({ status, size = 'sm' }) {
  const configs = {
    verified:   { label: 'Verified',   cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    flagged:    { label: 'Flagged',    cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    unverified: { label: 'Unverified', cls: 'bg-red-100 text-red-700 border-red-200' },
    pending:    { label: 'Pending',    cls: 'bg-gray-100 text-gray-600 border-gray-200' },
    clear:      { label: 'Clear',      cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    review_required: { label: 'Review Required', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    match_found: { label: 'Match Found', cls: 'bg-red-100 text-red-700 border-red-200' },
  };

  const cfg = configs[status] || configs.pending;
  const sizeClass = size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-xs';

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border font-medium ${sizeClass} ${cfg.cls}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
      {cfg.label}
    </span>
  );
}
