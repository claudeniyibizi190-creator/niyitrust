import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RECENT_MOCK = [
  { name: 'Amara Diallo', token: 'demo-applicant-1', score: 84, status: 'High Trust', date: '2026-05-25', nationality: 'Sudanese', flags: 0 },
  { name: 'Fatima Al-Hassan', token: 'sample-token-2', score: 61, status: 'Moderate Trust', date: '2026-05-24', nationality: 'Syrian', flags: 1 },
  { name: 'Jean-Pierre Mvondo', token: 'sample-token-3', score: 42, status: 'Low Trust', date: '2026-05-23', nationality: 'Cameroonian', flags: 2 },
];

export default function InstitutionDashboard() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [error, setError] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!token.trim()) { setError('Please enter a share token or link'); return; }
    setError('');
    const clean = token.trim().replace(/.*\/profile\//, '');
    navigate(`/institution/report/${clean}`);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="section-title text-2xl">
          {profile?.institution_name || 'Institution Dashboard'}
        </h1>
        <p className="text-gray-500 mt-1">Verify applicant identity profiles and access trust reports.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Search */}
        <div className="lg:col-span-2 card p-6">
          <h2 className="section-title mb-1">Verify an Applicant</h2>
          <p className="text-gray-500 text-sm mb-5">Enter a share token or paste the applicant's profile link.</p>

          <form onSubmit={handleSearch} className="space-y-3">
            <div>
              <label className="label">Share Token or Profile Link</label>
              <input
                className="input font-mono text-sm"
                placeholder="e.g. demo-applicant-1  or  https://niyitrust.io/profile/…"
                value={token}
                onChange={(e) => { setToken(e.target.value); setError(''); }}
              />
              {error && <p className="text-red-600 text-xs mt-1">{error}</p>}
            </div>
            <button type="submit" className="btn-primary">
              View Trust Report →
            </button>
          </form>

          <div className="mt-5 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-700">
            💡 <strong>Demo:</strong> Enter <code className="bg-blue-100 px-1 rounded">demo-applicant-1</code> to view a sample trust report.
          </div>
        </div>

        {/* Stats */}
        <div className="space-y-4">
          {[
            { label: 'Reports Accessed', value: '47', icon: '📋', color: 'text-navy-700' },
            { label: 'High Trust Profiles', value: '31', icon: '✅', color: 'text-emerald-600' },
            { label: 'Flagged for Review', value: '8', icon: '⚠️', color: 'text-amber-600' },
          ].map((s) => (
            <div key={s.label} className="card p-4 flex items-center gap-3">
              <span className="text-2xl">{s.icon}</span>
              <div>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent reports */}
      <div className="card p-6 mt-6">
        <h2 className="section-title mb-4">Recent Trust Reports</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Applicant</th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Nationality</th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Trust Score</th>
                <th className="text-left py-3 pr-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Flags</th>
                <th className="text-left py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">Viewed</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {RECENT_MOCK.map((r) => {
                const color = r.score >= 80 ? '#10b981' : r.score >= 60 ? '#f59e0b' : '#f97316';
                return (
                  <tr key={r.token} className="border-b border-gray-50 hover:bg-gray-50 transition">
                    <td className="py-3 pr-4 font-medium text-gray-900">{r.name}</td>
                    <td className="py-3 pr-4 text-gray-500">{r.nationality}</td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold" style={{ color }}>{r.score}</span>
                        <span className="text-xs text-gray-400">{r.status}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      {r.flags === 0 ? (
                        <span className="text-emerald-600 font-medium">None</span>
                      ) : (
                        <span className="text-red-600 font-medium">{r.flags} flag{r.flags > 1 ? 's' : ''}</span>
                      )}
                    </td>
                    <td className="py-3 text-gray-400 text-xs">{r.date}</td>
                    <td className="py-3">
                      <button
                        className="text-navy-600 text-xs font-medium hover:underline"
                        onClick={() => navigate(`/institution/report/${r.token}`)}
                      >
                        View →
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
