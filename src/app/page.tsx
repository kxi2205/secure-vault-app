export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <main className="relative flex flex-col items-center justify-center min-h-screen p-8">
        <div className="text-center max-w-5xl">
          {/* Hero Section */}
          <div className="mb-8">
            <h1 className="text-7xl md:text-8xl font-bold text-white mb-6 tracking-tight">
              Secure Vault
            </h1>
            <p className="text-2xl md:text-3xl text-purple-200 mb-4 font-light">
              Bank-Grade Security for Your Digital Life
            </p>
            <p className="text-lg text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed">
              Military-grade encryption meets elegant design. Store passwords, generate unbreakable credentials, and access your vault from anywhere with absolute confidence.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-20">
            <a
              href="/signup"
              className="group relative px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-105"
            >
              <span className="relative z-10">Get Started Free</span>
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-400 to-blue-400 opacity-0 group-hover:opacity-100 blur transition-opacity duration-300"></div>
            </a>
            <a
              href="/login"
              className="px-10 py-5 bg-white/10 backdrop-blur-lg text-white rounded-2xl font-semibold text-lg border-2 border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105"
            >
              Sign In
            </a>
            <a
              href="/admin"
              className="px-10 py-5 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-2xl font-semibold text-lg shadow-2xl hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-105 border-2 border-red-400/30"
            >
              Admin Demo
            </a>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <div className="group bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Military-Grade Encryption</h3>
              <p className="text-slate-300 leading-relaxed">
                AES-256-GCM with PBKDF2 key derivation. Your data is encrypted client-side before it ever touches our servers.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
              <div className="w-14 h-14 bg-gradient-to-br from-pink-500 to-purple-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Smart Password Generator</h3>
              <p className="text-slate-300 leading-relaxed">
                Generate cryptographically secure passwords with custom rules. Never reuse passwords again.
              </p>
            </div>

            <div className="group bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-105">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 group-hover:rotate-12 transition-transform duration-300">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">Instant Search</h3>
              <p className="text-slate-300 leading-relaxed">
                Lightning-fast search across all credentials. Find what you need in milliseconds.
              </p>
            </div>
          </div>

          {/* Encryption Demo Banner */}
          <div className="mt-16 max-w-3xl mx-auto">
            <div className="bg-gradient-to-r from-red-500/20 to-orange-500/20 backdrop-blur-xl rounded-2xl p-6 border border-red-500/30">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                </div>
                <div className="flex-1 text-left">
                  <h3 className="text-xl font-bold text-white mb-2">See Encryption in Action</h3>
                  <p className="text-slate-300 text-sm mb-3">
                    Click <strong>&quot;Admin Demo&quot;</strong> to see what a server administrator would see in the database - only encrypted blobs! 
                    Compare that with the client view where you can decrypt and read your passwords.
                  </p>
                  <p className="text-slate-400 text-xs">
                    This proves our zero-knowledge architecture: even we cannot read your data.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="mt-12 flex flex-wrap justify-center gap-8 items-center opacity-60">
            <div className="text-slate-400 text-sm">
              <span className="font-semibold text-white">256-bit</span> Encryption
            </div>
            <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
            <div className="text-slate-400 text-sm">
              <span className="font-semibold text-white">Zero-Knowledge</span> Architecture
            </div>
            <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
            <div className="text-slate-400 text-sm">
              <span className="font-semibold text-white">Open Source</span> Crypto
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
