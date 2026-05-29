import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { signIn, demo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn(email, password);
      const role = result?.role || result?.user?.role;
      navigate(role === 'institution' ? '/institution/dashboard' : '/app/dashboard');
    } catch (err) {
      setError(err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) => {
    setEmail(role === 'applicant' ? 'applicant@demo.com' : 'institution@demo.com');
    setPassword('demo1234');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-navy-800 flex-col justify-between p-12">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center">
            <span className="text-navy-700 font-black text-sm">NT</span>
          </div>
          <span className="text-white font-bold text-xl">NiyiTrust</span>
        </Link>
        <div>
          <blockquote className="text-navy-100 text-2xl font-light leading-relaxed mb-6">
            "My documents were scattered across three countries. NiyiTrust gave me one verified identity the university could trust."
          </blockquote>
          <p className="text-navy-400 text-sm">— Amara D., Refugee applicant, Edinburgh 2025</p>
        </div>
        <div className="text-navy-500 text-sm">© 2026 NiyiTrust</div>
      </div>

      {/* Right panel */}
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

          <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
          <p className="text-gray-500 text-sm mb-8">Sign in to your NiyiTrust account</p>

          {demo && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
              <p className="text-amber-800 text-xs font-semibold mb-3">DEMO MODE — No Supabase configured</p>
              <div className="flex gap-2">
                <button onClick={() => fillDemo('applicant')} className="flex-1 text-xs bg-white border border-amber-300 text-amber-700 font-semibold rounded-lg py-2 hover:bg-amber-50 transition">
                  Fill Applicant Demo
                </button>
                <button onClick={() => fillDemo('institution')} className="flex-1 text-xs bg-white border border-amber-300 text-amber-700 font-semibold rounded-lg py-2 hover:bg-amber-50 transition">
                  Fill Institution Demo
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email address</label>
              <input
                type="email"
                className="input"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-navy-600 font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
