"use client";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import PasswordGenerator from "../../components/PasswordGenerator";

export default function LoginPage() {
  const { signin } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    try {
      await signin(email, password);
      router.push("/vault");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setErr(msg);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-10 border border-white/20">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
          <p className="text-slate-300">Access your secure vault</p>
        </div>
        
        <form onSubmit={handle} className="flex flex-col gap-5">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Email Address</label>
            <input 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              type="email"
              placeholder="you@example.com" 
              className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all" 
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">Master Password</label>
            <input 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              type="password" 
              placeholder="••••••••••••" 
              className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all" 
              required
            />
          </div>
          <button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-[1.02] mt-2">
            Sign In
          </button>
          {err && <div className="text-red-300 text-sm bg-red-500/20 p-4 rounded-xl border border-red-500/30">{err}</div>}
        </form>
        
        <p className="text-center text-slate-300 mt-8">
          Don&apos;t have an account? <a href="/signup" className="text-purple-300 hover:text-purple-200 font-semibold transition-colors">Sign up</a>
        </p>

        <div className="mt-8 pt-8 border-t border-white/10">
          <h2 className="text-lg font-semibold mb-4 text-white">Generate Strong Password</h2>
          <PasswordGenerator />
        </div>
      </div>
    </div>
  );
}
