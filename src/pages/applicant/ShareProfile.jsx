import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { calculateTrustScore, getScoreMeta } from '../../lib/trustScore';
import { getDocuments } from './DocumentVault';
import QRCode from 'qrcode.react';

export default function ShareProfile() {
  const { profile } = useAuth();
  const [docs, setDocs] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setDocs(getDocuments(profile?.id));
  }, [profile?.id]);

  const token = profile?.share_token || `demo-${profile?.id}`;
  const shareUrl = `${window.location.origin}/profile/${token}`;
  const ts = calculateTrustScore(docs);
  const meta = getScoreMeta(ts.overall_score);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const shareVia = [
    { label: 'Copy Link', icon: '🔗', action: copyLink },
    { label: 'Email', icon: '📧', action: () => window.open(`mailto:?subject=My NiyiTrust Profile&body=Please find my verified identity profile here: ${shareUrl}`) },
    { label: 'Open Profile', icon: '👁', action: () => window.open(shareUrl, '_blank') },
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title text-2xl">Share Your Profile</h1>
        <p className="text-gray-500 mt-1">Send your verified identity report to universities, employers, banks, or visa offices.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* QR Code + Link */}
        <div className="card p-8">
          <div className="text-center mb-6">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Your Shareable QR Code</p>
            <div className="inline-flex p-4 bg-white border-2 border-gray-200 rounded-2xl shadow-sm">
              <QRCode
                value={shareUrl}
                size={200}
                level="H"
                includeMargin={false}
                fgColor="#1e3a5f"
              />
            </div>
            <p className="text-xs text-gray-400 mt-3">Scan to view your public trust profile</p>
          </div>

          <div className="space-y-3">
            <div>
              <label className="label text-xs">Profile Link</label>
              <div className="flex gap-2">
                <input
                  className="input text-xs bg-gray-50 text-gray-600 flex-1"
                  value={shareUrl}
                  readOnly
                  onClick={(e) => e.target.select()}
                />
                <button
                  onClick={copyLink}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold transition border ${
                    copied
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-navy-50 text-navy-700 border-navy-200 hover:bg-navy-100'
                  }`}
                >
                  {copied ? '✓ Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              {shareVia.map((s) => (
                <button key={s.label} onClick={s.action} className="flex-1 flex flex-col items-center gap-1.5 py-3 bg-gray-50 border border-gray-200 rounded-xl hover:border-navy-300 hover:bg-navy-50 transition text-xs font-medium text-gray-700">
                  <span className="text-xl">{s.icon}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview card */}
        <div>
          <div className="card overflow-hidden">
            {/* Report header */}
            <div className="bg-navy-800 p-6 text-white">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 rounded bg-white flex items-center justify-center">
                  <span className="text-navy-700 font-black text-xs">NT</span>
                </div>
                <span className="font-bold text-sm">NiyiTrust Trust Report</span>
              </div>
              <div className="flex items-end gap-4">
                <div>
                  <p className="text-navy-300 text-xs mb-0.5">Applicant</p>
                  <p className="text-xl font-bold">{profile?.full_name || 'Your Name'}</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-navy-300 text-xs mb-0.5">Trust Score</p>
                  <p className="text-4xl font-black" style={{ color: meta.color }}>{ts.overall_score}</p>
                </div>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* Fields */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  ['Nationality', profile?.nationality],
                  ['Status', profile?.displacement_status?.replace(/_/g, ' ')],
                  ['Documents', `${ts.total_count} uploaded`],
                  ['Verified', `${ts.verified_count} confirmed`],
                ].filter(([, v]) => v).map(([label, val]) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-0.5">{label}</p>
                    <p className="text-sm font-semibold text-gray-800 capitalize">{val}</p>
                  </div>
                ))}
              </div>

              {/* Trust indicator */}
              <div className={`flex items-center gap-3 p-3 rounded-xl border ${meta.bg} ${meta.border}`}>
                <span className="text-xl">🔒</span>
                <div>
                  <p className={`font-semibold text-sm ${meta.tailwind}`}>{meta.label}</p>
                  <p className="text-xs text-gray-500">Verified by NiyiTrust AI Engine</p>
                </div>
              </div>
            </div>
          </div>

          {/* Privacy note */}
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <p className="text-blue-800 text-xs font-semibold mb-1">Privacy & Control</p>
            <p className="text-blue-700 text-xs leading-relaxed">
              Anyone with this link can view your public trust report. Your full documents are never shared — only verified field summaries, your score, and flags. You can rotate your link at any time.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
