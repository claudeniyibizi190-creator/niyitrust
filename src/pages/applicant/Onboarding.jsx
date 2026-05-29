import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const DISPLACEMENT_OPTIONS = [
  { value: 'refugee', label: 'Refugee', desc: 'Recognized under the 1951 Refugee Convention' },
  { value: 'asylum_seeker', label: 'Asylum Seeker', desc: 'Application for refugee status pending' },
  { value: 'stateless', label: 'Stateless Person', desc: 'Not considered a national by any state' },
  { value: 'idp', label: 'Internally Displaced', desc: 'Displaced within your home country' },
  { value: 'returnee', label: 'Returnee', desc: 'Returning to country of origin after displacement' },
];

const STEPS = ['Basic Info', 'Displacement', 'Contact', 'Complete'];

export default function Onboarding() {
  const { profile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    date_of_birth: '',
    nationality: '',
    gender: '',
    displacement_status: '',
    country_of_origin: '',
    country_of_asylum: '',
    phone: '',
    current_address: '',
    languages: '',
  });

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleNext = async () => {
    setError('');
    if (step < STEPS.length - 2) {
      setStep(step + 1);
    } else {
      setLoading(true);
      try {
        await updateProfile({ ...form, onboarding_complete: true });
        setStep(STEPS.length - 1);
      } catch (err) {
        setError(err.message || 'Failed to save profile');
      } finally {
        setLoading(false);
      }
    }
  };

  const canAdvance = () => {
    if (step === 0) return form.full_name && form.date_of_birth && form.nationality;
    if (step === 1) return form.displacement_status;
    if (step === 2) return true;
    return true;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-xl bg-navy-700 flex items-center justify-center">
              <span className="text-white font-black">NT</span>
            </div>
            <span className="font-bold text-navy-800 text-xl">NiyiTrust</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Set up your profile</h1>
          <p className="text-gray-500 text-sm mt-1">This takes about 2 minutes</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1 flex flex-col items-center gap-1.5">
              <div className={`w-full h-1.5 rounded-full transition-all ${i <= step ? 'bg-navy-600' : 'bg-gray-200'}`} />
              <span className={`text-xs font-medium ${i === step ? 'text-navy-700' : 'text-gray-400'}`}>{s}</span>
            </div>
          ))}
        </div>

        <div className="card p-8">
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

          {/* Step 0: Basic Info */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Basic Information</h2>
              <div>
                <label className="label">Full Legal Name *</label>
                <input className="input" placeholder="As it appears on your documents" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Date of Birth *</label>
                  <input type="date" className="input" value={form.date_of_birth} onChange={(e) => update('date_of_birth', e.target.value)} required />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input" value={form.gender} onChange={(e) => update('gender', e.target.value)}>
                    <option value="">Select…</option>
                    <option>Male</option><option>Female</option><option>Non-binary</option><option>Prefer not to say</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Nationality / Country of Origin *</label>
                <input className="input" placeholder="e.g. Sudanese, Syrian, Eritrean…" value={form.nationality} onChange={(e) => update('nationality', e.target.value)} required />
              </div>
              <div>
                <label className="label">Languages Spoken</label>
                <input className="input" placeholder="e.g. Arabic, English, French" value={form.languages} onChange={(e) => update('languages', e.target.value)} />
              </div>
            </div>
          )}

          {/* Step 1: Displacement */}
          {step === 1 && (
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-1">Displacement Status</h2>
              <p className="text-gray-500 text-sm mb-5">Select the category that best describes your current situation.</p>
              <div className="space-y-3">
                {DISPLACEMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      form.displacement_status === opt.value
                        ? 'border-navy-600 bg-navy-50'
                        : 'border-gray-200 hover:border-navy-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="status"
                      value={opt.value}
                      checked={form.displacement_status === opt.value}
                      onChange={() => update('displacement_status', opt.value)}
                      className="mt-0.5"
                    />
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{opt.label}</div>
                      <div className="text-gray-500 text-xs mt-0.5">{opt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4 mt-5">
                <div>
                  <label className="label">Country of Origin</label>
                  <input className="input" placeholder="Where you are from" value={form.country_of_origin} onChange={(e) => update('country_of_origin', e.target.value)} />
                </div>
                <div>
                  <label className="label">Country of Asylum / Residence</label>
                  <input className="input" placeholder="Where you are now" value={form.country_of_asylum} onChange={(e) => update('country_of_asylum', e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Contact */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Contact Information</h2>
              <p className="text-gray-500 text-sm -mt-2 mb-2">This information is only shared with institutions you authorize.</p>
              <div>
                <label className="label">Phone Number</label>
                <input className="input" placeholder="+1 234 567 8900" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
              </div>
              <div>
                <label className="label">Current Address / Location</label>
                <input className="input" placeholder="City, Country" value={form.current_address} onChange={(e) => update('current_address', e.target.value)} />
              </div>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-blue-800 text-xs font-medium">
                  🔒 Your contact details are encrypted and only visible to institutions you explicitly share your trust report with.
                </p>
              </div>
            </div>
          )}

          {/* Step 3: Complete */}
          {step === 3 && (
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4 text-3xl">
                ✅
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Profile created!</h2>
              <p className="text-gray-500 text-sm mb-6 max-w-xs mx-auto">
                Your NiyiTrust profile is ready. Now upload your documents to start building your trust score.
              </p>
              <div className="space-y-3">
                <button
                  className="btn-primary w-full justify-center py-3"
                  onClick={() => navigate('/app/vault')}
                >
                  Upload Documents →
                </button>
                <button
                  className="btn-secondary w-full justify-center py-3"
                  onClick={() => navigate('/app/dashboard')}
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          )}

          {step < 3 && (
            <div className="flex justify-between mt-8">
              {step > 0 ? (
                <button className="btn-secondary" onClick={() => setStep(step - 1)}>← Back</button>
              ) : (
                <div />
              )}
              <button
                className="btn-primary"
                onClick={handleNext}
                disabled={!canAdvance() || loading}
              >
                {loading ? 'Saving…' : step === 2 ? 'Complete Setup →' : 'Continue →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
