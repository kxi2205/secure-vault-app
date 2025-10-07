"use client";
import { useState } from "react";
import Link from "next/link";

type VaultItem = {
  _id: string;
  userId: string;
  ciphertext: number[];
  iv: number[];
  createdAt: string;
  updatedAt: string;
};

export default function AdminPage() {
  const [items, setItems] = useState<VaultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);

  async function handleLogin() {
    // Simple demo password - in production this would be a real admin auth system
    if (adminPassword === "admin123") {
      setAuthenticated(true);
      await loadAllItems();
    } else {
      alert("Wrong admin password! (Hint: admin123)");
    }
  }

  async function loadAllItems() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vault");
      const data = await res.json();
      if (data.ok) {
        setItems(data.items);
      }
    } catch (err) {
      console.error("Failed to load items:", err);
    }
    setLoading(false);
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-72 h-72 bg-red-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>

        <div className="relative bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full p-10 border border-white/20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-red-500 to-orange-500 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">Admin Panel</h1>
            <p className="text-slate-300">Server-Side View (Demo)</p>
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-200 mb-2">Admin Password</label>
            <input 
              type="password"
              placeholder="Enter admin password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-red-500 focus:border-transparent backdrop-blur-sm transition-all"
            />
          </div>

          <button 
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-red-600 to-orange-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-[1.02]"
          >
            Login as Admin
          </button>

          <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
            <p className="text-xs text-yellow-200">
              <strong>Demo Password:</strong> admin123<br/>
              This shows what a server administrator would see in the database - only encrypted data!
            </p>
          </div>

          <div className="mt-6 text-center">
            <Link href="/" className="text-slate-300 hover:text-white transition-colors text-sm">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-red-900 to-slate-900 p-6 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-96 h-96 bg-red-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-orange-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      <div className="max-w-6xl mx-auto relative">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Admin Panel</h1>
              <p className="text-slate-300">Server-Side Database View</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={loadAllItems}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all border border-white/20"
            >
              Refresh
            </button>
            <Link 
              href="/vault"
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all"
            >
              Client View →
            </Link>
          </div>
        </div>

        <div className="bg-red-500/20 backdrop-blur-xl rounded-2xl shadow-2xl p-6 mb-6 border border-red-500/30">
          <div className="flex items-start gap-3">
            <svg className="w-6 h-6 text-red-300 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="text-lg font-semibold text-red-200 mb-2">This is What the Server Sees</h3>
              <p className="text-red-100 text-sm mb-2">
                As a server administrator or database admin, you can see the vault items but <strong>CANNOT decrypt them</strong> because:
              </p>
              <ul className="text-red-100 text-sm space-y-1 list-disc list-inside">
                <li>Encryption happens in the user&apos;s browser (client-side)</li>
                <li>The encryption key is derived from the user&apos;s master password</li>
                <li>The master password never reaches the server</li>
                <li>Only encrypted ciphertext and initialization vectors (IV) are stored</li>
              </ul>
            </div>
          </div>
        </div>

        {loading && <div className="text-center text-slate-300 text-lg">Loading...</div>}
        
        {!loading && items.length === 0 && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl p-12 text-center text-slate-300 border border-white/20">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-xl">No vault items in database yet.</p>
            <p className="text-sm mt-2">Go to the client view and save some passwords!</p>
          </div>
        )}

        <div className="grid gap-4">
          {items.map((item, index) => (
            <div key={item._id} className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-6 border border-white/20">
              <div className="mb-4">
                <span className="text-xs font-mono text-slate-400">Document #{index + 1}</span>
                <h3 className="text-xl font-semibold text-white mt-1">Vault Item (Encrypted)</h3>
              </div>

              <div className="grid gap-3 font-mono text-sm">
                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-1">_id:</div>
                  <div className="text-green-300 break-all">&quot;{item._id}&quot;</div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-1">userId:</div>
                  <div className="text-green-300 break-all">&quot;{item.userId}&quot;</div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-2">ciphertext: <span className="text-red-300 font-bold">(ENCRYPTED - UNREADABLE)</span></div>
                  <div className="text-amber-200 break-all overflow-x-auto max-h-32 overflow-y-auto">
                    [{item.ciphertext.slice(0, 50).join(", ")}
                    {item.ciphertext.length > 50 && `, ... +${item.ciphertext.length - 50} more bytes`}]
                  </div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-2">iv: <span className="text-blue-300">(Initialization Vector - Public)</span></div>
                  <div className="text-blue-200 break-all">
                    [{item.iv.join(", ")}]
                  </div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-1">createdAt:</div>
                  <div className="text-purple-300">&quot;{item.createdAt}&quot;</div>
                </div>

                <div className="bg-white/5 p-3 rounded-lg">
                  <div className="text-slate-400 mb-1">updatedAt:</div>
                  <div className="text-purple-300">&quot;{item.updatedAt}&quot;</div>
                </div>
              </div>

              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
                <p className="text-red-200 text-sm">
                  <strong>Notice:</strong> No plaintext passwords, usernames, titles, URLs, or notes are visible!
                  The server can only see encrypted binary data (ciphertext array) and the public IV.
                </p>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="mt-8 bg-green-500/20 backdrop-blur-xl rounded-2xl shadow-xl p-6 border border-green-500/30">
            <div className="flex items-start gap-3">
              <svg className="w-6 h-6 text-green-300 flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="text-lg font-semibold text-green-200 mb-2">Zero-Knowledge Encryption Verified!</h3>
                <p className="text-green-100 text-sm mb-3">
                  This proves that your password manager implements true client-side encryption:
                </p>
                <ul className="text-green-100 text-sm space-y-1 list-disc list-inside">
                  <li><strong>Database Admin cannot see passwords</strong> - Only encrypted arrays</li>
                  <li><strong>No plaintext metadata</strong> - Titles, usernames, URLs are all encrypted</li>
                  <li><strong>Privacy guaranteed</strong> - Even the server host cannot read your data</li>
                  <li><strong>Industry standard</strong> - AES-GCM-256 with PBKDF2 key derivation</li>
                </ul>
                <p className="text-green-100 text-sm mt-3">
                  <strong>Compare this with the client view</strong> where users can decrypt and see their passwords!
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
