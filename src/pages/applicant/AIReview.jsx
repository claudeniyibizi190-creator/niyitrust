import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DOC_LABELS } from '../../lib/trustScore';
import StatusBadge from '../../components/StatusBadge';
import RiskFlag from '../../components/RiskFlag';
import { getDocuments } from './DocumentVault';

const DOC_ICONS = { passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' };

export default function AIReview() {
  const { profile } = useAuth();
  const [docs, setDocs] = useState([]);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    setDocs(getDocuments(profile?.id));
  }, [profile?.id]);

  const allFlags = docs.flatMap((d) =>
    (d.flags || []).map((f) => ({ ...f, document_type: d.document_type }))
  );
  const highFlags = allFlags.filter((f) => f.severity === 'high');

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title text-2xl">AI Document Review</h1>
        <p className="text-gray-500 mt-1">Automated analysis of each document — consistency, authenticity, and completeness.</p>
      </div>

      {docs.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-4xl mb-3">🤖</p>
          <p className="font-semibold text-gray-700 mb-1">No documents to review</p>
          <p className="text-gray-400 text-sm mb-4">Upload documents in your vault to trigger AI verification.</p>
          <Link to="/app/vault" className="btn-primary">Go to Document Vault →</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary banner */}
          <div className={`rounded-xl p-4 border flex items-center gap-4 ${
            highFlags.length === 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50 border-amber-200'
          }`}>
            <span className="text-3xl">{highFlags.length === 0 ? '✅' : '⚠️'}</span>
            <div>
              <p className={`font-semibold text-sm ${highFlags.length === 0 ? 'text-emerald-800' : 'text-amber-800'}`}>
                {highFlags.length === 0
                  ? 'All documents passed high-severity checks'
                  : `${highFlags.length} high-severity flag${highFlags.length > 1 ? 's' : ''} require attention`}
              </p>
              <p className="text-xs text-gray-500 mt-0.5">
                {docs.filter((d) => d.verification_status === 'verified').length} verified ·{' '}
                {docs.filter((d) => d.verification_status === 'flagged').length} flagged ·{' '}
                {docs.filter((d) => d.verification_status === 'unverified').length} unverified
              </p>
            </div>
          </div>

          {/* Document review cards */}
          {docs.map((doc) => {
            const isOpen = expanded === doc.id;
            const checks = doc.consistency_checks || {};
            const passedChecks = Object.values(checks).filter((c) => c.pass !== false).length;
            const totalChecks = Object.keys(checks).length;

            return (
              <div key={doc.id} className="card overflow-hidden">
                {/* Header row */}
                <div
                  className="px-5 py-4 flex items-center gap-4 cursor-pointer hover:bg-gray-50 transition"
                  onClick={() => setExpanded(isOpen ? null : doc.id)}
                >
                  <div className="w-10 h-10 rounded-lg bg-navy-50 flex items-center justify-center text-xl flex-shrink-0">
                    {DOC_ICONS[doc.document_type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900 text-sm">{DOC_LABELS[doc.document_type]}</p>
                      <StatusBadge status={doc.verification_status || 'pending'} />
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-400">Confidence: {doc.confidence_score}%</span>
                      {totalChecks > 0 && (
                        <span className="text-xs text-gray-400">{passedChecks}/{totalChecks} checks passed</span>
                      )}
                      {doc.flags?.length > 0 && (
                        <span className="text-xs text-red-500 font-medium">{doc.flags.length} flag{doc.flags.length > 1 ? 's' : ''}</span>
                      )}
                    </div>
                  </div>
                  {/* Confidence bar */}
                  <div className="hidden sm:block w-32">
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
                  <span className="text-gray-400 text-sm">{isOpen ? '▲' : '▼'}</span>
                </div>

                {/* Expanded detail */}
                {isOpen && (
                  <div className="border-t border-gray-100 px-5 py-5 space-y-5 bg-gray-50">
                    {/* Consistency Checks */}
                    {Object.keys(checks).length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Consistency Checks</h4>
                        <div className="space-y-2">
                          {Object.entries(checks).map(([key, check]) => (
                            <div
                              key={key}
                              className={`flex items-start gap-3 p-3 rounded-lg border text-sm ${
                                check.pass !== false
                                  ? 'bg-white border-emerald-200'
                                  : 'bg-white border-red-200'
                              }`}
                            >
                              <span className="mt-0.5">{check.pass !== false ? '✅' : '❌'}</span>
                              <div>
                                <p className="font-medium text-gray-800 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                                <p className={`text-xs mt-0.5 ${check.pass !== false ? 'text-emerald-700' : 'text-red-700'}`}>
                                  {check.message}
                                </p>
                                {check.score != null && (
                                  <p className="text-xs text-gray-400 mt-0.5">
                                    Completeness: {Math.round(check.score * 100)}%
                                    {check.missing?.length > 0 && ` — Missing: ${check.missing.join(', ')}`}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Deepfake */}
                    {doc.deepfake_score != null && (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Photo Authenticity Analysis</h4>
                        <div className={`p-4 rounded-xl border ${doc.deepfake_score >= 70 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
                          <div className="flex items-center gap-3">
                            <span className="text-3xl font-black" style={{ color: doc.deepfake_score >= 70 ? '#10b981' : '#ef4444' }}>
                              {doc.deepfake_score}%
                            </span>
                            <div>
                              <p className="font-semibold text-sm">
                                {doc.deepfake_score >= 85 ? 'Authentic' : doc.deepfake_score >= 70 ? 'Likely Authentic' : 'Authenticity Concern'}
                              </p>
                              <p className="text-xs text-gray-500">
                                {doc.consistency_checks?.deepfakeAnalysis?.message || 'Deepfake analysis result'}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Flags */}
                    {doc.flags?.length > 0 ? (
                      <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Flags ({doc.flags.length})</h4>
                        <div className="space-y-2">
                          {doc.flags.map((flag, i) => <RiskFlag key={i} flag={flag} />)}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-emerald-700 font-medium">✓ No flags raised on this document</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
