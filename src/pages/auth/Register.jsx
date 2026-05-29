import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Register() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') || 'applicant');
  const [form, setForm] = useState({ email: '', password: '', confirm: '', full_name: '', institution_name: '', institution_type: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match'); return; }
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      await signUp(form.email, form.password, role, {
        full_name: form.full_name,
        institution_name: role === 'institution' ? form.institution_name : undefined,
        institution_type: role === 'institution' ? form.institution_type : undefined,
        onboarding_complete: false,
      });
      navigate('/onboarding');
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="hidden lg:flex lg:w-1/2 bg-navy-800 flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <span className="text-navy-700 font-black text-sm">NT</span>
          </div>
          <span className="text-white font-bold text-xl">NiyiTrust</span>
        </Link>
        <div>
          <h2 className="text-white text-3xl font-extrabold mb-4 leading-tight">
            {role === 'institution' ? 'Verify identities with confidence.' : 'Your identity, verified.'}
          </h2>
          <p className="text-navy-300 text-base leading-relaxed">
            {role === 'institution'
              ? 'Access standardized trust reports, AML screening indicators, and full audit trails for every applicant.'
              : 'Upload your documents once, share your verified profile with any institution worldwide.'}
          </p>
        </div>
        <div className="text-navy-500 text-sm">© 2026 NiyiTrust</div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-navy-700 flex items-center justify-center">
                <span className="text-white font-black text-xs">NT</span>
              </div>
              <span className="font-bold text-navy-800">NiyiTrust</span>
            </Link>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Create an account</h1>
          <p className="text-gray-500 text-sm mb-6">Join NiyiTrust — free to get started</p>

          {/* Role selector */}
          <div className="flex rounded-xl border border-gray-200 overflow-hidden mb-6 bg-white">
            {['applicant', 'institution'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                  role === r ? 'bg-navy-700 text-white' : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                {r === 'applicant' ? '👤 Applicant' : '🏛️ Institution'}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">{role === 'institution' ? 'Contact Name' : 'Full Name'}</label>
              <input className="input" placeholder="Your full name" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required />
            </div>
            {role === 'institution' && (
              <>
                <div>
                  <label className="label">Institution Name</label>
                  <input className="input" placeholder="University / Bank / Employer…" value={form.institution_name} onChange={(e) => update('institution_name', e.target.value)} required />
                </div>
                <div>
                  <label className="label">Institution Type</label>
                  <select className="input" value={form.institution_type} onChange={(e) => update('institution_type', e.target.value)} required>
                    <option value="">Select type…</option>
                    <option value="university">University / College</option>
                    <option value="bank">Bank / Financial Institution</option>
                    <option value="employer">Employer</option>
                    <option value="visa_office">Visa / Immigration Office</option>
                    <option value="ngo">NGO / Aid Organisation</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </>
            )}
            <div>
              <label className="label">Email address</label>
              <input type="email" className="input" placeholder="you@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" className="input" placeholder="Min. 8 characters" value={form.password} onChange={(e) => update('password', e.target.value)} required />
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" className="input" placeholder="Repeat password" value={form.confirm} onChange={(e) => update('confirm', e.target.value)} required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
              {loading ? 'Creating account…' : 'Create Account'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{' '}
            <Link to="/login" className="text-navy-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
