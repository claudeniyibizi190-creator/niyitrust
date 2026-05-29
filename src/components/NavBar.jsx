import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavLink({ to, children }) {
  const { pathname } = useLocation();
  const active = pathname === to || pathname.startsWith(to + '/');
  return (
    <Link
      to={to}
      className={`text-sm font-medium transition-colors px-1 pb-0.5 border-b-2 ${
        active ? 'text-white border-white' : 'text-navy-200 border-transparent hover:text-white hover:border-navy-300'
      }`}
    >
      {children}
    </Link>
  );
}

export default function NavBar() {
  const { profile, signOut, demo } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const isApplicant = profile?.role === 'applicant';
  const isInstitution = profile?.role === 'institution';

  return (
    <header className="bg-navy-700 border-b border-navy-600 sticky top-0 z-40">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-white flex items-center justify-center">
            <span className="text-navy-700 font-black text-xs">NT</span>
          </div>
          <span className="text-white font-bold text-base tracking-tight">NiyiTrust</span>
          {demo && (
            <span className="ml-1 px-1.5 py-0.5 bg-amber-400 text-amber-900 text-xs font-bold rounded">
              DEMO
            </span>
          )}
        </Link>

        <div className="flex items-center gap-5">
          {isApplicant && (
            <>
              <NavLink to="/app/dashboard">Dashboard</NavLink>
              <NavLink to="/app/vault">Documents</NavLink>
              <NavLink to="/app/review">AI Review</NavLink>
              <NavLink to="/app/score">Trust Score</NavLink>
              <NavLink to="/app/share">Share</NavLink>
            </>
          )}
          {isInstitution && (
            <>
              <NavLink to="/institution/dashboard">Dashboard</NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-3">
          {profile && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-navy-500 flex items-center justify-center">
                <span className="text-white text-xs font-semibold">
                  {(profile.full_name || profile.email || '?')[0].toUpperCase()}
                </span>
              </div>
              <span className="text-navy-200 text-sm">
                {profile.full_name?.split(' ')[0] || profile.email}
              </span>
            </div>
          )}
          {profile ? (
            <button
              onClick={handleSignOut}
              className="text-xs text-navy-300 hover:text-white transition-colors border border-navy-500 hover:border-navy-300 rounded-md px-3 py-1.5"
            >
              Sign out
            </button>
          ) : (
            <Link
              to="/login"
              className="text-xs text-navy-300 hover:text-white transition-colors border border-navy-500 hover:border-navy-300 rounded-md px-3 py-1.5"
            >
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
