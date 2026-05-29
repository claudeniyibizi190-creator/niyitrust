import StatusBadge from './StatusBadge';
import { DOC_LABELS } from '../lib/trustScore';

const DOC_ICONS = {
  passport: '🛂',
  refugee_certificate: '📋',
  academic_transcript: '🎓',
  employment_record: '💼',
  biometric_photo: '📷',
};

export default function DocumentCard({ document, onClick, onUpload }) {
  if (!document) return null;

  const { document_type, verification_status, confidence_score, uploaded_at } = document;
  const icon = DOC_ICONS[document_type] || '📄';
  const label = DOC_LABELS[document_type] || document_type;
  const uploaded = uploaded_at ? new Date(uploaded_at).toLocaleDateString() : null;

  return (
    <div
      className={`bg-white rounded-xl border transition-all cursor-pointer hover:shadow-md hover:-translate-y-0.5 ${
        verification_status === 'verified'
          ? 'border-emerald-200 hover:border-emerald-300'
          : verification_status === 'flagged'
          ? 'border-amber-200 hover:border-amber-300'
          : verification_status === 'unverified'
          ? 'border-red-200 hover:border-red-300'
          : 'border-gray-200 hover:border-navy-300'
      }`}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center text-xl">
            {icon}
          </div>
          <StatusBadge status={verification_status || 'pending'} />
        </div>
        <h3 className="font-semibold text-gray-900 text-sm mb-1">{label}</h3>
        {uploaded && <p className="text-xs text-gray-400">Uploaded {uploaded}</p>}
        {confidence_score != null && (
          <div className="mt-3">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs text-gray-500">Confidence</span>
              <span className="text-xs font-semibold text-gray-700">{confidence_score}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${confidence_score}%`,
                  background:
                    confidence_score >= 75
                      ? '#10b981'
                      : confidence_score >= 45
                      ? '#f59e0b'
                      : '#ef4444',
                }}
              />
            </div>
          </div>
        )}
      </div>
      {!document.file_url && onUpload && (
        <div
          className="border-t border-dashed border-gray-200 px-4 py-2.5 text-center"
          onClick={(e) => { e.stopPropagation(); onUpload(document_type); }}
        >
          <span className="text-xs text-navy-600 font-medium hover:text-navy-800">+ Upload Document</span>
        </div>
      )}
    </div>
  );
}
