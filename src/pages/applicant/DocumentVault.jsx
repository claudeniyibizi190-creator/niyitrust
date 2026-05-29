import { useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { analyzeDocument } from '../../lib/aiEngine';
import { DOC_LABELS } from '../../lib/trustScore';
import StatusBadge from '../../components/StatusBadge';

const DOC_TYPES = ['passport', 'refugee_certificate', 'academic_transcript', 'employment_record', 'biometric_photo'];
const DOC_ICONS = { passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' };

const META_FIELDS = {
  passport: [
    { key: 'document_number', label: 'Document Number', type: 'text' },
    { key: 'issuing_country', label: 'Issuing Country', type: 'text' },
    { key: 'issue_date', label: 'Issue Date', type: 'date' },
    { key: 'expiry_date', label: 'Expiry Date', type: 'date' },
    { key: 'dob', label: 'Date of Birth on Document', type: 'date' },
    { key: 'nationality', label: 'Nationality on Document', type: 'text' },
  ],
  refugee_certificate: [
    { key: 'refugee_id', label: 'Refugee ID Number', type: 'text' },
    { key: 'issuing_authority', label: 'Issuing Authority (e.g. UNHCR)', type: 'text' },
    { key: 'issue_date', label: 'Issue Date', type: 'date' },
    { key: 'expiry_date', label: 'Expiry Date', type: 'date' },
    { key: 'dob', label: 'Date of Birth on Certificate', type: 'date' },
  ],
  academic_transcript: [
    { key: 'institution', label: 'Institution Name', type: 'text' },
    { key: 'degree', label: 'Degree / Qualification', type: 'text' },
    { key: 'graduation_date', label: 'Graduation Date', type: 'date' },
    { key: 'gpa', label: 'GPA / Grade', type: 'text' },
  ],
  employment_record: [
    { key: 'employer', label: 'Employer Name', type: 'text' },
    { key: 'position', label: 'Position / Title', type: 'text' },
    { key: 'start_date', label: 'Start Date', type: 'date' },
    { key: 'end_date', label: 'End Date', type: 'date' },
  ],
  biometric_photo: [
    { key: 'face_detected', label: 'Face Clearly Visible?', type: 'select', options: ['true', 'false'] },
    { key: 'quality_score', label: 'Estimated Quality (0–1)', type: 'number', placeholder: '0.9' },
  ],
};

export function getDocuments(userId) {
  try {
    const raw = localStorage.getItem(`niyitrust_docs_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveDocuments(userId, docs) {
  localStorage.setItem(`niyitrust_docs_${userId}`, JSON.stringify(docs));
}

export default function DocumentVault() {
  const { profile } = useAuth();
  const [docs, setDocs] = useState(() => getDocuments(profile?.id));
  const [modal, setModal] = useState(null); // docType
  const [metadata, setMetadata] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [detailDoc, setDetailDoc] = useState(null);
  const fileRef = useRef();

  const openUpload = (docType) => {
    setModal(docType);
    setMetadata({});
    setFile(null);
    setPreview(null);
  };

  const handleFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    if (f.type.startsWith('image/')) {
      const url = URL.createObjectURL(f);
      setPreview(url);
    } else {
      setPreview(null);
    }
  };

  const handleUpload = async () => {
    if (!file && !Object.keys(metadata).length) return;
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 1800)); // Simulate AI processing time

    const result = analyzeDocument(modal, { ...metadata, full_name: profile?.full_name }, profile, docs);

    const newDoc = {
      id: `doc_${Date.now()}`,
      document_type: modal,
      file_url: preview || (file ? '#' : null),
      file_name: file?.name || modal,
      uploaded_at: new Date().toISOString(),
      ...result,
      flags: result.flags || [],
    };

    const updated = docs.filter((d) => d.document_type !== modal).concat(newDoc);
    setDocs(updated);
    saveDocuments(profile?.id, updated);
    setAnalyzing(false);
    setModal(null);
  };

  const removeDoc = (docId) => {
    const updated = docs.filter((d) => d.id !== docId);
    setDocs(updated);
    saveDocuments(profile?.id, updated);
    setDetailDoc(null);
  };

  const uploadedTypes = new Set(docs.map((d) => d.document_type));

  return (
    <div>
      <div className="page-header">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="section-title text-2xl">Document Vault</h1>
            <p className="text-gray-500 mt-1">Upload and manage your identity documents securely.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            {docs.length} / {DOC_TYPES.length} uploaded
          </div>
        </div>
      </div>

      {/* Document grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DOC_TYPES.map((type) => {
          const doc = docs.find((d) => d.document_type === type);
          return (
            <div
              key={type}
              className={`bg-white rounded-xl border-2 transition-all ${
                doc?.verification_status === 'verified' ? 'border-emerald-200' :
                doc?.verification_status === 'flagged' ? 'border-amber-200' :
                doc?.verification_status === 'unverified' ? 'border-red-200' :
                'border-dashed border-gray-200 hover:border-navy-300'
              }`}
            >
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-11 h-11 rounded-xl bg-navy-50 flex items-center justify-center text-2xl">
                    {DOC_ICONS[type]}
                  </div>
                  {doc && <StatusBadge status={doc.verification_status || 'pending'} />}
                </div>
                <h3 className="font-semibold text-gray-900 text-sm mb-0.5">{DOC_LABELS[type]}</h3>
                {doc ? (
                  <>
                    <p className="text-xs text-gray-400 mb-3">{new Date(doc.uploaded_at).toLocaleDateString()}</p>
                    {doc.confidence_score != null && (
                      <div>
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Confidence</span><span className="font-medium">{doc.confidence_score}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${doc.confidence_score}%`,
                              background: doc.confidence_score >= 75 ? '#10b981' : doc.confidence_score >= 45 ? '#f59e0b' : '#ef4444',
                            }}
                          />
                        </div>
                      </div>
                    )}
                    <div className="flex gap-2 mt-4">
                      <button className="flex-1 text-xs py-1.5 bg-navy-50 border border-navy-200 text-navy-700 rounded-lg font-medium hover:bg-navy-100 transition" onClick={() => setDetailDoc(doc)}>
                        View Details
                      </button>
                      <button className="text-xs py-1.5 px-3 bg-red-50 border border-red-200 text-red-600 rounded-lg font-medium hover:bg-red-100 transition" onClick={() => removeDoc(doc.id)}>
                        Remove
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="mt-4">
                    <p className="text-xs text-gray-400 mb-3">Not uploaded</p>
                    <button className="w-full btn-primary justify-center text-xs py-2" onClick={() => openUpload(type)}>
                      + Upload
                    </button>
                  </div>
                )}
              </div>
              {doc && (
                <div
                  className="border-t border-gray-100 px-5 py-2.5 flex items-center gap-1.5 cursor-pointer hover:bg-gray-50"
                  onClick={() => openUpload(type)}
                >
                  <span className="text-xs text-gray-400">Re-upload document</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{DOC_ICONS[modal]}</span>
                  <div>
                    <h2 className="font-bold text-gray-900">Upload {DOC_LABELS[modal]}</h2>
                    <p className="text-xs text-gray-400">Provide file + document details</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-gray-700 text-xl" onClick={() => setModal(null)}>✕</button>
              </div>
            </div>

            {analyzing ? (
              <div className="p-10 text-center">
                <div className="w-14 h-14 border-4 border-navy-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="font-semibold text-gray-900 mb-1">AI Verification in Progress</p>
                <p className="text-gray-500 text-sm">Analyzing consistency, dates, and authenticity…</p>
              </div>
            ) : (
              <div className="p-6 space-y-4">
                {/* File upload */}
                <div>
                  <label className="label">Document File</label>
                  <div
                    className="border-2 border-dashed border-gray-200 rounded-xl p-5 text-center cursor-pointer hover:border-navy-400 hover:bg-navy-50 transition"
                    onClick={() => fileRef.current?.click()}
                  >
                    {preview ? (
                      <img src={preview} alt="preview" className="max-h-32 mx-auto rounded-lg object-contain" />
                    ) : (
                      <>
                        <p className="text-3xl mb-2">📎</p>
                        <p className="text-sm font-medium text-gray-600">{file ? file.name : 'Click to select file'}</p>
                        <p className="text-xs text-gray-400 mt-1">PDF, JPG, PNG, HEIC up to 20MB</p>
                      </>
                    )}
                  </div>
                  <input ref={fileRef} type="file" className="hidden" accept="image/*,.pdf" onChange={handleFile} />
                </div>

                {/* Metadata fields */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Document Details (for AI verification)</p>
                  {(META_FIELDS[modal] || []).map((field) => (
                    <div key={field.key}>
                      <label className="label">{field.label}</label>
                      {field.type === 'select' ? (
                        <select className="input" value={metadata[field.key] || ''} onChange={(e) => setMetadata((p) => ({ ...p, [field.key]: e.target.value }))}>
                          <option value="">Select…</option>
                          {field.options.map((o) => <option key={o} value={o}>{o}</option>)}
                        </select>
                      ) : (
                        <input
                          type={field.type}
                          className="input"
                          placeholder={field.placeholder || ''}
                          value={metadata[field.key] || ''}
                          onChange={(e) => setMetadata((p) => ({ ...p, [field.key]: e.target.value }))}
                          step={field.type === 'number' ? '0.01' : undefined}
                          min={field.type === 'number' ? '0' : undefined}
                          max={field.type === 'number' ? '1' : undefined}
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex gap-3 pt-2">
                  <button className="btn-secondary flex-1 justify-center" onClick={() => setModal(null)}>Cancel</button>
                  <button className="btn-primary flex-1 justify-center" onClick={handleUpload} disabled={!file && !Object.values(metadata).some(Boolean)}>
                    Verify Document →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {detailDoc && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{DOC_ICONS[detailDoc.document_type]}</span>
                <div>
                  <h2 className="font-bold text-gray-900">{DOC_LABELS[detailDoc.document_type]}</h2>
                  <StatusBadge status={detailDoc.verification_status} size="sm" />
                </div>
              </div>
              <button className="text-gray-400 hover:text-gray-700 text-xl" onClick={() => setDetailDoc(null)}>✕</button>
            </div>
            <div className="p-6 space-y-5">
              {/* Confidence */}
              <div>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="font-medium text-gray-700">Confidence Score</span>
                  <span className="font-bold">{detailDoc.confidence_score}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${detailDoc.confidence_score}%`,
                      background: detailDoc.confidence_score >= 75 ? '#10b981' : detailDoc.confidence_score >= 45 ? '#f59e0b' : '#ef4444',
                    }}
                  />
                </div>
              </div>

              {/* Consistency Checks */}
              {detailDoc.consistency_checks && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Consistency Checks</p>
                  <div className="space-y-2">
                    {Object.entries(detailDoc.consistency_checks).map(([key, check]) => (
                      <div key={key} className={`flex items-start gap-2 p-2.5 rounded-lg text-xs ${check.pass ? 'bg-emerald-50' : 'bg-red-50'}`}>
                        <span>{check.pass ? '✅' : '❌'}</span>
                        <div>
                          <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}: </span>
                          <span className={check.pass ? 'text-emerald-700' : 'text-red-700'}>{check.message}</span>
                          {check.score != null && <span className="text-gray-500 ml-1">({Math.round(check.score * 100)}% complete)</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Flags */}
              {detailDoc.flags?.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">Flags ({detailDoc.flags.length})</p>
                  <div className="space-y-2">
                    {detailDoc.flags.map((flag, i) => (
                      <div key={i} className={`p-2.5 rounded-lg text-xs border ${flag.severity === 'high' ? 'bg-red-50 border-red-200 text-red-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                        <span className="font-semibold capitalize">[{flag.severity}] {flag.type?.replace(/_/g, ' ')}: </span>
                        {flag.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Deepfake */}
              {detailDoc.deepfake_score != null && (
                <div className="p-3 bg-gray-50 rounded-xl">
                  <p className="text-sm font-semibold text-gray-700 mb-1">Photo Authenticity Score</p>
                  <p className="text-2xl font-bold" style={{ color: detailDoc.deepfake_score >= 70 ? '#10b981' : '#ef4444' }}>
                    {detailDoc.deepfake_score}%
                  </p>
                  <p className="text-xs text-gray-500">
                    {detailDoc.deepfake_score >= 85 ? 'No manipulation markers detected' :
                     detailDoc.deepfake_score >= 70 ? 'Minor inconsistencies — likely authentic' :
                     'Authenticity concerns — manual review recommended'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
