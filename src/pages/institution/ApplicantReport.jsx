import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { calculateTrustScore, getScoreMeta, DOC_LABELS } from '../../lib/trustScore';
import { runAMLScreening, runAdverseMedia } from '../../lib/aiEngine';
import { generatePDFReport } from '../../lib/pdfReport';
import TrustGauge from '../../components/TrustGauge';
import StatusBadge from '../../components/StatusBadge';
import RiskFlag from '../../components/RiskFlag';

// Demo applicant data
const DEMO_PROFILE = {
  id: 'demo-applicant-1',
  full_name: 'Amara Diallo',
  nationality: 'Sudanese',
  displacement_status: 'Refugee',
  date_of_birth: '1995-03-14',
  languages: 'Arabic, English, French',
  country_of_origin: 'Sudan',
  country_of_asylum: 'United Kingdom',
  share_token: 'demo-applicant-1',
  email: 'applicant@demo.com',
};

const DEMO_DOCS = [
  { id: '1', document_type: 'passport', verification_status: 'verified', confidence_score: 91, uploaded_at: '2026-05-10T10:00:00Z', flags: [], consistency_checks: { nameConsistency: { pass: true, message: 'Name matches profile' }, dateLogic: { pass: true, message: 'Date logic consistent' }, issuerFormat: { pass: true, message: 'Issuer format valid' }, completeness: { pass: true, score: 1, message: 'All required fields present' } } },
  { id: '2', document_type: 'refugee_certificate', verification_status: 'verified', confidence_score: 87, uploaded_at: '2026-05-11T11:00:00Z', flags: [], consistency_checks: { nameConsistency: { pass: true, message: 'Name matches profile' }, dateLogic: { pass: true, message: 'Date logic consistent' }, issuerFormat: { pass: true, message: 'UNHCR format recognized' }, completeness: { pass: true, score: 0.9, message: '90% complete' } } },
  { id: '3', document_type: 'academic_transcript', verification_status: 'flagged', confidence_score: 58, uploaded_at: '2026-05-12T09:00:00Z', flags: [{ type: 'incomplete', message: 'Missing GPA field', severity: 'medium' }], consistency_checks: { nameConsistency: { pass: true, message: 'Name matches' }, completeness: { pass: false, score: 0.75, message: 'Missing: gpa', missing: ['gpa'] } } },
  { id: '4', document_type: 'biometric_photo', verification_status: 'verified', confidence_score: 93, deepfake_score: 96, uploaded_at: '2026-05-10T10:30:00Z', flags: [], consistency_checks: { deepfakeAnalysis: { pass: true, score: 96, message: 'Photo appears authentic' } } },
];

const AUDIT_TRAIL = [
  { action: 'Profile created', date: '2026-05-10 09:14', actor: 'Applicant' },
  { action: 'Passport uploaded and verified', date: '2026-05-10 10:02', actor: 'AI Engine' },
  { action: 'Refugee Certificate uploaded and verified', date: '2026-05-11 11:08', actor: 'AI Engine' },
  { action: 'Academic Transcript uploaded — flagged', date: '2026-05-12 09:22', actor: 'AI Engine' },
  { action: 'Biometric photo verified (96% authenticity)', date: '2026-05-10 10:31', actor: 'AI Engine' },
  { action: 'Trust report shared with institution', date: '2026-05-25 14:10', actor: 'Applicant' },
];

export default function ApplicantReport() {
  const { token } = useParams();
  const [profile, setProfile] = useState(null);
  const [docs, setDocs] = useState([]);
  const [ts, setTs] = useState(null);
  const [aml, setAml] = useState(null);
  const [media, setMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    // In a real app: fetch from Supabase by share_token
    // For demo, use demo data or try localStorage
    let p = DEMO_PROFILE;
    let d = DEMO_DOCS;

    if (token !== 'demo-applicant-1') {
      // Try to load from localStorage (when institution views applicant who used same browser)
      const allKeys = Object.keys(localStorage).filter((k) => k.startsWith('niyitrust_docs_'));
      if (allKeys.length > 0) {
        try { d = JSON.parse(localStorage.getItem(allKeys[0])) || []; } catch { d = []; }
      } else {
        d = [];
      }
    }

    setProfile(p);
    setDocs(d);
    setTs(calculateTrustScore(d));
    setAml(runAMLScreening(p));
    setMedia(runAdverseMedia(p));
    setLoading(false);
  }, [token]);

  const downloadPDF = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 600));
    const pdf = generatePDFReport(profile, docs, ts);
    pdf.save(`NiyiTrust_Report_${profile.full_name?.replace(/\s/g, '_')}_${Date.now()}.pdf`);
    setGenerating(false);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-10 h-10 border-4 border-navy-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return (
    <div className="card p-12 text-center">
      <p className="text-4xl mb-3">🔍</p>
      <p className="font-semibold text-gray-700">Profile not found</p>
      <p className="text-gray-400 text-sm mt-1">The share token may be invalid or expired.</p>
      <Link to="/institution/dashboard" className="btn-primary mt-4">← Back to Dashboard</Link>
    </div>
  );

  const meta = getScoreMeta(ts?.overall_score ?? 0);
  const amlColors = { clear: 'bg-emerald-50 border-emerald-200 text-emerald-800', review_required: 'bg-amber-50 border-amber-200 text-amber-800', match_found: 'bg-red-50 border-red-200 text-red-800' };
  const amlIcon = { clear: '✅', review_required: '⚠️', match_found: '🚨' };

  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/institution/dashboard" className="text-sm text-navy-600 hover:underline flex items-center gap-1 mb-1">
            ← Dashboard
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Trust Report — {profile.full_name}</h1>
          <p className="text-gray-500 text-sm mt-0.5">Token: <code className="text-xs bg-gray-100 px-1.5 py-0.5 rounded">{token}</code></p>
        </div>
        <button onClick={downloadPDF} disabled={generating} className="btn-primary gap-2">
          {generating ? '⏳ Generating…' : '⬇ Download PDF'}
        </button>
      </div>

      {/* Profile + Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Applicant info */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-start justify-between mb-5">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-navy-100 flex items-center justify-center text-2xl font-bold text-navy-700">
                {profile.full_name?.[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{profile.full_name}</h2>
                <p className="text-gray-500 text-sm">{profile.nationality} · {profile.displacement_status?.replace(/_/g, ' ')}</p>
              </div>
            </div>
            <StatusBadge status={ts?.overall_score >= 60 ? 'verified' : 'flagged'} size="lg" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
            {[
              ['Date of Birth', profile.date_of_birth],
              ['Country of Origin', profile.country_of_origin],
              ['Country of Asylum', profile.country_of_asylum],
              ['Languages', profile.languages],
              ['Documents', `${ts?.total_count || 0} uploaded`],
              ['Verified', `${ts?.verified_count || 0} confirmed`],
            ].filter(([, v]) => v).map(([label, val]) => (
              <div key={label}>
                <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="font-medium text-gray-800 mt-0.5">{val}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Score */}
        <div className="card p-6 flex flex-col items-center text-center">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Trust Score</p>
          <TrustGauge score={ts?.overall_score ?? 0} size={160} />
          <div className="mt-4 w-full space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Completeness</span><span className="font-semibold">{ts?.completeness_score ?? 0}%</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Risk flags</span><span className={`font-semibold ${ts?.risk_flags?.length > 0 ? 'text-red-600' : 'text-emerald-600'}`}>{ts?.risk_flags?.length ?? 0}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* AML / PEP / Sanctions */}
        <div className="card p-6">
          <h2 className="section-title mb-4">AML / PEP / Sanctions Screening</h2>
          <div className={`flex items-start gap-3 p-4 rounded-xl border ${amlColors[aml?.status] || amlColors.clear}`}>
            <span className="text-2xl">{amlIcon[aml?.status]}</span>
            <div>
              <p className="font-bold text-sm capitalize">{aml?.status?.replace(/_/g, ' ')}</p>
              <p className="text-xs mt-0.5 opacity-80">{aml?.detail}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Screened against AML, PEP, and OFAC/UN/EU sanctions lists. Indicative only — not a substitute for full compliance due diligence.</p>
        </div>

        {/* Adverse Media */}
        <div className="card p-6">
          <h2 className="section-title mb-4">Adverse Media Screening</h2>
          <div className={`flex items-start gap-3 p-4 rounded-xl border ${media?.found ? 'bg-amber-50 border-amber-200' : 'bg-emerald-50 border-emerald-200'}`}>
            <span className="text-2xl">{media?.found ? '📰' : '✅'}</span>
            <div>
              <p className={`font-bold text-sm ${media?.found ? 'text-amber-800' : 'text-emerald-800'}`}>
                {media?.found ? `${media.count} Adverse Article${media.count > 1 ? 's' : ''} Found` : 'No Adverse Media Found'}
              </p>
              <p className="text-xs mt-0.5 opacity-80">{media?.summary}</p>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3">Automated search across public news sources. Results are indicative and should be reviewed by a compliance officer.</p>
        </div>
      </div>

      {/* Document breakdown */}
      <div className="card p-6 mb-6">
        <h2 className="section-title mb-4">Verified Document Summary</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {['Document', 'Status', 'Confidence', 'Checks Passed', 'Flags'].map((h) => (
                  <th key={h} className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {docs.map((doc) => {
                const checks = doc.consistency_checks || {};
                const passed = Object.values(checks).filter((c) => c.pass !== false).length;
                const total = Object.keys(checks).length;
                return (
                  <tr key={doc.id} className="border-b border-gray-50">
                    <td className="py-3 pr-4 font-medium">{DOC_LABELS[doc.document_type]}</td>
                    <td className="py-3 pr-4"><StatusBadge status={doc.verification_status} /></td>
                    <td className="py-3 pr-4">
                      <span className="font-bold" style={{ color: doc.confidence_score >= 75 ? '#10b981' : doc.confidence_score >= 45 ? '#f59e0b' : '#ef4444' }}>
                        {doc.confidence_score}%
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{total > 0 ? `${passed}/${total}` : '—'}</td>
                    <td className="py-3">
                      {doc.flags?.length === 0 ? (
                        <span className="text-emerald-600 font-medium">None</span>
                      ) : (
                        <span className="text-amber-600 font-medium">{doc.flags?.length}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Flags */}
      {ts?.risk_flags?.length > 0 && (
        <div className="card p-6 mb-6">
          <h2 className="section-title mb-4">Risk Flags</h2>
          <div className="space-y-2">
            {ts.risk_flags.map((flag, i) => <RiskFlag key={i} flag={flag} />)}
          </div>
        </div>
      )}

      {/* Audit Trail */}
      <div className="card p-6">
        <h2 className="section-title mb-4">Audit Trail</h2>
        <div className="space-y-0">
          {AUDIT_TRAIL.map((entry, i) => (
            <div key={i} className="flex gap-4 pb-4 last:pb-0">
              <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-navy-600 mt-1.5 flex-shrink-0" />
                {i < AUDIT_TRAIL.length - 1 && <div className="w-px bg-gray-200 flex-1 mt-1" />}
              </div>
              <div className="pb-4 last:pb-0">
                <p className="text-sm font-medium text-gray-900">{entry.action}</p>
                <p className="text-xs text-gray-400 mt-0.5">{entry.date} · {entry.actor}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
