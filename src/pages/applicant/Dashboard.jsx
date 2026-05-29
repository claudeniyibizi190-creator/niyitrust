import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { calculateTrustScore, getScoreMeta, DOC_LABELS } from '../../lib/trustScore';
import TrustGauge from '../../components/TrustGauge';
import StatusBadge from '../../components/StatusBadge';
import { getDocuments } from './DocumentVault';

export default function ApplicantDashboard() {
  const { profile } = useAuth();
  const [docs, setDocs] = useState([]);
  const [trustScore, setTrustScore] = useState(null);

  useEffect(() => {
    const stored = getDocuments(profile?.id);
    setDocs(stored);
    setTrustScore(calculateTrustScore(stored));
  }, [profile?.id]);

  const score = trustScore?.overall_score ?? 0;
  const meta = getScoreMeta(score);

  const quickActions = [
    { label: 'Upload Document', icon: '📄', to: '/app/vault', color: 'bg-navy-50 border-navy-200 text-navy-700' },
    { label: 'View AI Review', icon: '🤖', to: '/app/review', color: 'bg-purple-50 border-purple-200 text-purple-700' },
    { label: 'Trust Score', icon: '📊', to: '/app/score', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
    { label: 'Share Profile', icon: '🔗', to: '/app/share', color: 'bg-blue-50 border-blue-200 text-blue-700' },
  ];

  return (
    <div>
      {/* Page header */}
      <div className="page-header">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {profile?.full_name?.split(' ')[0] || 'there'} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's an overview of your NiyiTrust identity profile.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trust Score card */}
        <div className="card p-6 flex flex-col items-center text-center">
          <h2 className="section-title mb-1">Trust Score</h2>
          <p className="text-gray-400 text-xs mb-5">Based on {docs.length} document{docs.length !== 1 ? 's' : ''}</p>
          <TrustGauge score={score} size={180} />
          <div className="mt-5 w-full space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Verified documents</span>
              <span className="font-semibold text-emerald-600">{trustScore?.verified_count ?? 0} / {trustScore?.total_count ?? 0}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Profile completeness</span>
              <span className="font-semibold">{trustScore?.completeness_score ?? 0}%</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Risk flags</span>
              <span className={`font-semibold ${trustScore?.risk_flags?.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                {trustScore?.risk_flags?.length ?? 0}
              </span>
            </div>
          </div>
          <Link to="/app/score" className="btn-secondary mt-5 w-full justify-center text-sm">
            Full Score Report →
          </Link>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick actions */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {quickActions.map((a) => (
                <Link
                  key={a.to}
                  to={a.to}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center hover:shadow-sm transition-all ${a.color}`}
                >
                  <span className="text-2xl">{a.icon}</span>
                  <span className="text-xs font-semibold leading-tight">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Document status */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Document Status</h2>
              <Link to="/app/vault" className="text-sm text-navy-600 font-medium hover:underline">Manage →</Link>
            </div>
            {docs.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-200 rounded-xl">
                <p className="text-3xl mb-2">📂</p>
                <p className="text-gray-500 text-sm font-medium">No documents uploaded yet</p>
                <Link to="/app/vault" className="btn-primary mt-3 text-sm">Upload your first document</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {docs.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{{ passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' }[doc.document_type] || '📄'}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{DOC_LABELS[doc.document_type] || doc.document_type}</p>
                        <p className="text-xs text-gray-400">{doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : 'Uploaded'}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {doc.confidence_score != null && (
                        <span className="text-xs text-gray-400">{doc.confidence_score}%</span>
                      )}
                      <StatusBadge status={doc.verification_status || 'pending'} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile info */}
          <div className="card p-6">
            <h2 className="section-title mb-4">Profile Summary</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                ['Name', profile?.full_name],
                ['Nationality', profile?.nationality],
                ['Displacement Status', profile?.displacement_status],
                ['Date of Birth', profile?.date_of_birth],
                ['Languages', profile?.languages],
                ['Location', profile?.current_address],
              ].map(([label, val]) => val ? (
                <div key={label}>
                  <span className="text-gray-400 text-xs uppercase tracking-wide">{label}</span>
                  <p className="font-medium text-gray-800 mt-0.5 capitalize">{val.replace(/_/g, ' ')}</p>
                </div>
              ) : null)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
