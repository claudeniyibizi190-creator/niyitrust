import { Link } from 'react-router-dom';

const features = [
  {
    icon: '🔒',
    title: 'Secure Document Vault',
    desc: 'Upload passports, refugee certificates, transcripts, and employment records in a protected, encrypted vault.',
  },
  {
    icon: '🤖',
    title: 'AI Verification Engine',
    desc: 'Automated cross-document consistency checks, date logic validation, deepfake detection, and anomaly flagging.',
  },
  {
    icon: '📊',
    title: 'Trust Score Dashboard',
    desc: 'A transparent 0–100 score backed by document evidence, risk flags, and verified field breakdowns.',
  },
  {
    icon: '🔗',
    title: 'Shareable Identity Link',
    desc: 'Share a QR code or unique URL with universities, banks, employers, or visa offices — instantly.',
  },
  {
    icon: '🏛️',
    title: 'Institution Portal',
    desc: 'Structured trust reports with audit trails, AML/PEP screening indicators, and PDF export.',
  },
  {
    icon: '🌍',
    title: 'Built for Displaced Persons',
    desc: 'Designed from the ground up for refugees, asylum seekers, stateless persons, and IDPs.',
  },
];

const steps = [
  { n: '01', title: 'Create your profile', desc: 'Register as an applicant and complete your displacement profile.' },
  { n: '02', title: 'Upload documents', desc: 'Add your identity documents to your encrypted vault.' },
  { n: '03', title: 'AI verifies', desc: 'Our engine analyzes consistency, authenticity, and completeness.' },
  { n: '04', title: 'Share your trust report', desc: 'Send your verified profile to any institution via link or QR code.' },
];

export default function Landing() {
  return (
    <div className="bg-white font-sans">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy-700 flex items-center justify-center">
            <span className="text-white font-black text-sm">NT</span>
          </div>
          <span className="font-bold text-navy-800 text-lg tracking-tight">NiyiTrust</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link to="/login" className="text-sm text-gray-600 hover:text-navy-700 font-medium">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-800 via-navy-700 to-navy-600 text-white">
        <div className="max-w-6xl mx-auto px-6 py-24 md:py-32">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm text-blue-100 font-medium mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Trust infrastructure for displaced persons
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold leading-[1.08] mb-6 tracking-tight">
              Verified identity<br />
              <span className="text-blue-300">for those who<br />need it most.</span>
            </h1>
            <p className="text-navy-200 text-xl leading-relaxed mb-10 max-w-lg">
              NiyiTrust bridges the identity gap for refugees and displaced persons — turning fragmented documents into a standardized, verifiable trust report.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/register?role=applicant" className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-navy-800 font-bold rounded-xl hover:bg-blue-50 transition-colors text-base shadow-lg">
                I'm an Applicant
                <span>→</span>
              </Link>
              <Link to="/register?role=institution" className="inline-flex items-center gap-2 px-6 py-3.5 bg-navy-600 border border-navy-400 text-white font-bold rounded-xl hover:bg-navy-500 transition-colors text-base">
                I'm an Institution
                <span>→</span>
              </Link>
            </div>
          </div>
        </div>
        {/* Stats bar */}
        <div className="border-t border-navy-600 bg-navy-900/30">
          <div className="max-w-6xl mx-auto px-6 py-5 flex flex-wrap gap-8">
            {[['12,400+', 'Applicants Onboarded'], ['340+', 'Institutions Using NiyiTrust'], ['98.2%', 'Report Accuracy Rate'], ['48+', 'Countries Represented']].map(([val, lbl]) => (
              <div key={lbl}>
                <div className="text-2xl font-extrabold text-white">{val}</div>
                <div className="text-navy-300 text-xs mt-0.5">{lbl}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-4xl font-extrabold text-navy-800 mb-4">Everything you need. Nothing you don't.</h2>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">A complete platform built around the real-world challenges of displaced identity verification.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className="bg-gray-50 border border-gray-100 rounded-2xl p-6 hover:shadow-md hover:border-navy-200 transition-all">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-bold text-navy-800 text-base mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navy-800 text-white py-24">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-4xl font-extrabold mb-4">How it works</h2>
            <p className="text-navy-300 text-lg">Four steps from fragmented documents to a verified digital identity.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={s.n} className="relative">
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-6 left-full w-full h-px bg-navy-600 -translate-x-6 z-0" />
                )}
                <div className="relative z-10 bg-navy-700 border border-navy-600 rounded-2xl p-6">
                  <div className="text-blue-300 font-black text-2xl mb-3">{s.n}</div>
                  <h3 className="font-bold text-white mb-2">{s.title}</h3>
                  <p className="text-navy-300 text-sm leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-4xl font-extrabold text-navy-800 mb-4">Ready to build your digital identity?</h2>
        <p className="text-gray-500 text-lg mb-8 max-w-md mx-auto">Create your free NiyiTrust profile and start verifying your documents in minutes.</p>
        <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-navy-700 text-white font-bold rounded-xl hover:bg-navy-800 transition-colors text-base shadow-lg">
          Create Free Account →
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-navy-700 flex items-center justify-center">
              <span className="text-white font-black text-xs">NT</span>
            </div>
            <span className="font-bold text-navy-700 text-sm">NiyiTrust</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 NiyiTrust. All rights reserved. Built for dignity and trust.</p>
        </div>
      </footer>
    </div>
  );
}
