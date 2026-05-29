import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { calculateTrustScore, getScoreMeta, DOC_LABELS } from '../../lib/trustScore';
import TrustGauge from '../../components/TrustGauge';
import StatusBadge from '../../components/StatusBadge';
import RiskFlag from '../../components/RiskFlag';
import { getDocuments } from './DocumentVault';

const DOC_WEIGHTS = { passport: 30, refugee_certificate: 25, academic_transcript: 20, employment_record: 15, biometric_photo: 10 };

export default function TrustScorePage() {
  const { profile } = useAuth();
  const [docs, setDocs] = useState([]);
  const [ts, setTs] = useState(null);

  useEffect(() => {
    const stored = getDocuments(profile?.id);
    setDocs(stored);
    setTs(calculateTrustScore(stored));
  }, [profile?.id]);

  if (!ts) return null;
  const meta = getScoreMeta(ts.overall_score);

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title text-2xl">Trust Score</h1>
        <p className="text-gray-500 mt-1">Your verified identity strength, backed by document evidence.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Score gauge */}
        <div className="card p-8 flex flex-col items-center text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5">Overall Trust Score</p>
          <TrustGauge score={ts.overall_score} size={200} />
          <div className="mt-6 w-full space-y-3">
            <div className={`flex items-center justify-between p-3 rounded-xl border text-sm ${meta.bg} ${meta.border}`}>
              <span className={`font-semibold ${meta.tailwind}`}>Status</span>
              <span className={`font-bold ${meta.tailwind}`}>{meta.label}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 px-1">
              <span>Documents verified</span>
              <span className="font-semibold">{ts.verified_count} / {ts.total_count}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 px-1">
              <span>Profile completeness</span>
              <span className="font-semibold">{ts.completeness_score}%</span>
            </div>
            <div className="flex justify-between text-sm text-gray-600 px-1">
              <span>High-severity flags</span>
              <span className={`font-semibold ${ts.risk_flags.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {ts.risk_flags.length}
              </span>
            </div>
          </div>
          <Link to="/app/share" className="btn-primary mt-6 w-full justify-center">
            Share This Profile →
          </Link>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Score breakdown */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Score Breakdown by Document</h2>
            {docs.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                <p className="text-3xl mb-2">📊</p>
                <p className="text-gray-500 text-sm">No documents uploaded yet</p>
                <Link to="/app/vault" className="btn-primary mt-3 text-sm">Upload Documents</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Uploaded docs */}
                {docs.map((doc) => {
                  const breakdown = ts.breakdown[doc.document_type];
                  const weight = DOC_WEIGHTS[doc.document_type] || 10;
                  return (
                    <div key={doc.id} className="flex items-center gap-4">
                      <div className="w-8 text-center text-lg">
                        {{ passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' }[doc.document_type]}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-700">{DOC_LABELS[doc.document_type]}</span>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={doc.verification_status || 'pending'} />
                            <span className="text-xs text-gray-400">weight: {weight}%</span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${breakdown?.score ?? 0}%`,
                              background: doc.verification_status === 'verified' ? '#10b981' :
                                          doc.verification_status === 'flagged' ? '#f59e0b' : '#ef4444',
                            }}
                          />
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 mt-1">
                          <span>Score contribution: {Math.round((breakdown?.score ?? 0) * weight / 100)}pts</span>
                          <span>{breakdown?.score ?? 0}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Missing docs */}
                {Object.keys(DOC_WEIGHTS)
                  .filter((t) => !docs.some((d) => d.document_type === t))
                  .map((type) => (
                    <div key={type} className="flex items-center gap-4 opacity-50">
                      <div className="w-8 text-center text-lg">
                        {{ passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' }[type]}
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="font-medium text-gray-500">{DOC_LABELS[type]}</span>
                          <span className="text-xs text-gray-400">not uploaded · weight: {DOC_WEIGHTS[type]}%</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full" />
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>

          {/* Risk Flags */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Risk Flags</h2>
            {ts.risk_flags.length === 0 ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <span className="text-2xl">✅</span>
                <div>
                  <p className="font-semibold text-emerald-800 text-sm">No high-severity risk flags</p>
                  <p className="text-emerald-600 text-xs mt-0.5">Your documents passed all high-severity consistency checks.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {ts.risk_flags.map((flag, i) => <RiskFlag key={i} flag={flag} />)}
              </div>
            )}
          </div>

          {/* How to improve */}
          <div className="card p-6 bg-navy-800 text-white border-0">
            <h2 className="text-base font-bold mb-3">How to improve your score</h2>
            <ul className="space-y-2">
              {Object.keys(DOC_WEIGHTS).filter((t) => !docs.some((d) => d.document_type === t && d.verification_status === 'verified')).slice(0, 3).map((type) => (
                <li key={type} className="flex items-center gap-2 text-sm text-navy-200">
                  <span className="text-emerald-400">→</span>
                  Upload and verify your {DOC_LABELS[type].toLowerCase()} (+{DOC_WEIGHTS[type]} pts potential)
                </li>
              ))}
              {ts.risk_flags.length > 0 && (
                <li className="flex items-center gap-2 text-sm text-navy-200">
                  <span className="text-emerald-400">→</span>
                  Resolve {ts.risk_flags.length} flagged issue{ts.risk_flags.length > 1 ? 's' : ''} in your documents
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
