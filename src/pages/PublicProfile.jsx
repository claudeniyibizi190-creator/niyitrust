import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { calculateTrustScore, getScoreMeta, DOC_LABELS } from '../lib/trustScore';
import TrustGauge from '../components/TrustGauge';
import StatusBadge from '../components/StatusBadge';

const DEMO_PROFILE = {
  full_name: 'Amara Diallo',
  nationality: 'Sudanese',
  displacement_status: 'Refugee',
  country_of_origin: 'Sudan',
  country_of_asylum: 'United Kingdom',
  languages: 'Arabic, English, French',
};

const DEMO_DOCS = [
  { id: '1', document_type: 'passport', verification_status: 'verified', confidence_score: 91, uploaded_at: '2026-05-10T10:00:00Z', flags: [] },
  { id: '2', document_type: 'refugee_certificate', verification_status: 'verified', confidence_score: 87, uploaded_at: '2026-05-11T11:00:00Z', flags: [] },
  { id: '3', document_type: 'academic_transcript', verification_status: 'flagged', confidence_score: 58, uploaded_at: '2026-05-12T09:00:00Z', flags: [{ type: 'incomplete', message: 'Missing GPA field', severity: 'medium' }] },
  { id: '4', document_type: 'biometric_photo', verification_status: 'verified', confidence_score: 93, uploaded_at: '2026-05-10T10:30:00Z', flags: [] },
];

export default function PublicProfile() {
  const { token } = useParams();
  const [profile, setProfile] = useState(null);
  const [docs, setDocs] = useState([]);
  const [ts, setTs] = useState(null);

  useEffect(() => {
    let p = DEMO_PROFILE;
    let d = DEMO_DOCS;

    if (token !== 'demo-applicant-1') {
      const allKeys = Object.keys(localStorage).filter((k) => k.startsWith('niyitrust_docs_'));
      if (allKeys.length > 0) {
        try { d = JSON.parse(localStorage.getItem(allKeys[0])) || []; } catch { d = []; }
      } else { d = []; }
    }

    setProfile(p);
    setDocs(d);
    setTs(calculateTrustScore(d));
  }, [token]);

  if (!profile) return null;
  const meta = getScoreMeta(ts?.overall_score ?? 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-navy-800 py-4">
        <div className="max-w-3xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-white flex items-center justify-center">
              <span className="text-navy-700 font-black text-xs">NT</span>
            </div>
            <span className="text-white font-bold">NiyiTrust</span>
          </Link>
          <span className="text-navy-400 text-xs">Verified Identity Report</span>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 py-8">
        {/* Profile card */}
        <div className="card overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-navy-700 to-navy-600 p-6 text-white">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-black">
                  {profile.full_name?.[0]}
                </div>
                <div>
                  <h1 className="text-2xl font-bold">{profile.full_name}</h1>
                  <p className="text-navy-200 text-sm mt-0.5">{profile.nationality} · {profile.displacement_status?.replace(/_/g, ' ')}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-navy-300 text-xs mb-0.5">Trust Score</p>
                <p className="text-5xl font-black" style={{ color: meta.color }}>{ts?.overall_score ?? 0}</p>
                <p className="text-xs" style={{ color: meta.color }}>{meta.label}</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mb-6">
              {[
                ['Country of Origin', profile.country_of_origin],
                ['Country of Asylum', profile.country_of_asylum],
                ['Languages', profile.languages],
                ['Documents Submitted', ts?.total_count ?? 0],
                ['Verified Documents', ts?.verified_count ?? 0],
                ['Profile Completeness', `${ts?.completeness_score ?? 0}%`],
              ].filter(([, v]) => v).map(([label, val]) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                  <p className="font-semibold text-gray-800 mt-0.5">{val}</p>
                </div>
              ))}
            </div>

            {/* Score gauge */}
            <div className="flex items-center justify-center py-2">
              <TrustGauge score={ts?.overall_score ?? 0} size={160} />
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="card p-6 mb-6">
          <h2 className="section-title mb-4">Document Summary</h2>
          <div className="space-y-3">
            {docs.map((doc) => (
              <div key={doc.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-lg">{{ passport: '🛂', refugee_certificate: '📋', academic_transcript: '🎓', employment_record: '💼', biometric_photo: '📷' }[doc.document_type]}</span>
                  <p className="font-medium text-gray-900 text-sm">{DOC_LABELS[doc.document_type]}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-400">{doc.confidence_score}%</span>
                  <StatusBadge status={doc.verification_status} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trust indicators */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { icon: '🔒', label: 'End-to-end encrypted', desc: 'Documents never shared directly' },
            { icon: '🤖', label: 'AI-verified', desc: 'Automated consistency checks' },
            { icon: '📋', label: 'Auditable', desc: 'Full audit trail available' },
          ].map((t) => (
            <div key={t.label} className="card p-4 text-center">
              <span className="text-2xl">{t.icon}</span>
              <p className="font-semibold text-gray-900 text-sm mt-2">{t.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{t.desc}</p>
            </div>
          ))}
        </div>

        {/* Institution CTA */}
        <div className="card p-6 bg-navy-800 text-white border-0 text-center">
          <p className="font-bold text-base mb-1">Are you an institution?</p>
          <p className="text-navy-300 text-sm mb-4">Sign in to access the full trust report, AML screening results, and audit trail.</p>
          <Link to="/register?role=institution" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-navy-800 font-bold rounded-xl hover:bg-blue-50 transition text-sm">
            Access Full Report →
          </Link>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-400">
            This report was generated by <strong>NiyiTrust</strong>. For verification inquiries, contact{' '}
            <a href="mailto:claudeniyibizi190@gmail.com" className="text-navy-600 hover:underline">claudeniyibizi190@gmail.com</a>
          </p>
        </div>
      </div>
    </div>
  );
}
