const SEVERITY_STYLES = {
  high:   { cls: 'bg-red-50 border-red-200 text-red-800',    icon: '⚠', iconCls: 'text-red-500' },
  medium: { cls: 'bg-amber-50 border-amber-200 text-amber-800', icon: '●', iconCls: 'text-amber-500' },
  low:    { cls: 'bg-blue-50 border-blue-200 text-blue-800',  icon: 'ℹ', iconCls: 'text-blue-500' },
};

export default function RiskFlag({ flag }) {
  const s = SEVERITY_STYLES[flag.severity] || SEVERITY_STYLES.low;
  return (
    <div className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${s.cls}`}>
      <span className={`mt-0.5 font-bold ${s.iconCls}`}>{s.icon}</span>
      <div>
        <span className="font-semibold capitalize">{flag.type?.replace(/_/g, ' ')}: </span>
        {flag.message}
        {flag.document_type && (
          <span className="ml-1 text-xs opacity-60">({flag.document_type.replace(/_/g, ' ')})</span>
        )}
      </div>
    </div>
  );
}
