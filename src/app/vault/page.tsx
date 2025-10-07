"use client";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState, useRef } from "react";
import { deriveKeyFromPassword, encryptJSON, decryptToJSON } from "../../lib/cryptoClient";
import PasswordGenerator from "../../components/PasswordGenerator";
import { exportVaultData, importVaultData } from "../../lib/exportImport";

type VaultItem = {
  _id: string;
  title?: string;
  username?: string;
  url?: string;
  notes?: string;
  ciphertext: number[];
  iv: number[];
};

type DecryptedItem = {
  id: string;
  title: string;
  username: string;
  password: string;
  url: string;
  notes: string;
};

export default function VaultPage() {
  const { user, signout } = useAuth();
  const [items, setItems] = useState<DecryptedItem[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", username: "", password: "", url: "", notes: "" });
  const [masterPassword, setMasterPassword] = useState("");
  const [copyMsg, setCopyMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showImportExport, setShowImportExport] = useState(false);
  const keyRef = useRef<CryptoKey | null>(null);
  const copyTimerRef = useRef<NodeJS.Timeout | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    loadItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function loadItems() {
    if (!user || !keyRef.current) return;
    setLoading(true);
    try {
      const res = await fetch("/api/vault", { headers: { "x-user-id": user.id } });
      const data = await res.json();
      if (data.ok && data.items) {
        const decrypted = await Promise.all(
          data.items.map(async (item: VaultItem) => {
            try {
              const plain = await decryptToJSON(keyRef.current!, item.iv, item.ciphertext);
              return { id: item._id, ...plain };
            } catch {
              return { id: item._id, title: "[Decrypt error]", username: "", password: "", url: "", notes: "" };
            }
          })
        );
        setItems(decrypted);
      }
    } catch {
      console.error("Failed to load items");
    }
    setLoading(false);
  }

  async function unlockVault() {
    if (!user || !masterPassword) return;
    try {
      const salt = new Uint8Array(user.cryptoSalt || []);
      const key = await deriveKeyFromPassword(masterPassword, salt);
      keyRef.current = key;
      await loadItems();
    } catch {
      alert("Failed to unlock vault. Check your password.");
    }
  }

  function openModal(item?: DecryptedItem) {
    if (item) {
      setEditingId(item.id);
      setForm({ title: item.title, username: item.username, password: item.password, url: item.url, notes: item.notes });
    } else {
      setEditingId(null);
      setForm({ title: "", username: "", password: "", url: "", notes: "" });
    }
    setShowModal(true);
  }

  async function saveItem() {
    if (!user || !keyRef.current) return;
    try {
      // Encrypt the entire form data
      const encrypted = await encryptJSON(keyRef.current, form);
      const method = editingId ? "PUT" : "POST";
      // Only send encrypted data - no plaintext metadata
      const body = { ...encrypted, id: editingId };
      const res = await fetch("/api/vault", { method, headers: { "x-user-id": user.id, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.ok) {
        setShowModal(false);
        await loadItems();
      }
    } catch {
      alert("Failed to save item.");
    }
  }

  async function deleteItem(id: string) {
    if (!user || !confirm("Delete this item?")) return;
    try {
      const res = await fetch(`/api/vault?id=${id}`, { method: "DELETE", headers: { "x-user-id": user.id } });
      const data = await res.json();
      if (data.ok) await loadItems();
    } catch {
      alert("Failed to delete item.");
    }
  }

  async function copyPassword(pwd: string) {
    await navigator.clipboard.writeText(pwd);
    setCopyMsg("Copied! Auto-clearing in 15s...");
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      navigator.clipboard.writeText("");
      setCopyMsg("Clipboard cleared.");
      setTimeout(() => setCopyMsg(null), 2000);
    }, 15000);
  }

  async function handleExport() {
    if (!user || !keyRef.current) return;
    try {
      await exportVaultData(items, keyRef.current, user.email);
      setCopyMsg("Vault exported successfully!");
      setTimeout(() => setCopyMsg(null), 3000);
    } catch {
      alert("Failed to export vault data.");
    }
  }

  async function handleImport(event: React.ChangeEvent<HTMLInputElement>) {
    if (!user || !keyRef.current || !event.target.files || !event.target.files[0]) return;
    
    try {
      setLoading(true);
      const file = event.target.files[0];
      const importedData = await importVaultData(file);
      
      // Show confirmation
      const confirmed = confirm(
        `Import ${importedData.itemCount} items from backup?\n` +
        `Exported: ${new Date(importedData.exportedAt).toLocaleString()}\n` +
        `This will add these items to your vault (existing items won't be deleted).`
      );
      
      if (!confirmed) {
        setLoading(false);
        return;
      }
      
      // Import each item
      let successCount = 0;
      for (const item of importedData.items) {
        try {
          const encrypted = await encryptJSON(keyRef.current, {
            title: item.title,
            username: item.username,
            password: item.password,
            url: item.url || "",
            notes: item.notes || ""
          });
          
          const res = await fetch("/api/vault", {
            method: "POST",
            headers: {
              "x-user-id": user.id,
              "Content-Type": "application/json"
            },
            body: JSON.stringify(encrypted)
          });
          
          if (res.ok) successCount++;
        } catch (error) {
          console.error("Failed to import item:", item.title, error);
        }
      }
      
      await loadItems();
      setCopyMsg(`Successfully imported ${successCount} of ${importedData.itemCount} items!`);
      setTimeout(() => setCopyMsg(null), 5000);
      setShowImportExport(false);
      
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      alert("Failed to import vault data. Please check the file format.");
    } finally {
      setLoading(false);
    }
  }

  const filtered = items.filter((it) => {
    const q = search.toLowerCase();
    return it.title.toLowerCase().includes(q);
  });

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
        <div className="relative bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-2xl border border-white/20">
          <p className="text-lg text-white">Please <a href="/login" className="text-purple-300 hover:text-purple-200 underline font-semibold">log in</a> to view your vault.</p>
        </div>
      </div>
    );
  }

  if (!keyRef.current) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute bottom-20 left-20 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        </div>
        <div className="relative bg-white/10 backdrop-blur-xl p-10 rounded-3xl shadow-2xl max-w-md w-full border border-white/20">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Unlock Your Vault</h1>
            <p className="text-slate-300">Enter your master password</p>
          </div>
          <input
            type="password"
            placeholder="Master password"
            value={masterPassword}
            onChange={(e) => setMasterPassword(e.target.value)}
            className="w-full p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all mb-4"
            onKeyDown={(e) => e.key === "Enter" && unlockVault()}
          />
          <button onClick={unlockVault} className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-[1.02]">
            Unlock
          </button>
          <button onClick={signout} className="w-full mt-4 text-slate-300 hover:text-white transition-colors">Sign out</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 right-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-20 left-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>
      
      <div className="max-w-6xl mx-auto relative">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-500 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white">Secure Vault</h1>
              <p className="text-slate-400 text-sm mt-1">Client-Side View (Decrypted)</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setShowImportExport(true)}
              className="text-xs sm:text-sm text-slate-300 hover:text-white transition-colors px-3 sm:px-4 py-2 bg-gradient-to-r from-green-600/20 to-emerald-600/20 rounded-lg border border-green-500/30 backdrop-blur-sm whitespace-nowrap"
            >
              Import/Export
            </button>
            <a 
              href="/admin"
              className="text-xs sm:text-sm text-slate-300 hover:text-white transition-colors px-3 sm:px-4 py-2 bg-gradient-to-r from-red-600/20 to-orange-600/20 rounded-lg border border-red-500/30 backdrop-blur-sm whitespace-nowrap"
            >
              Admin View
            </a>
            <button onClick={signout} className="text-xs sm:text-sm text-slate-300 hover:text-white transition-colors px-3 sm:px-4 py-2 bg-white/10 rounded-lg border border-white/20 backdrop-blur-sm whitespace-nowrap">Sign out</button>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl p-4 sm:p-6 mb-6 border border-white/20">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="flex-1 relative">
              <svg className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                placeholder="Search vault..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all"
              />
            </div>
            <button onClick={() => openModal()} className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-[1.02] whitespace-nowrap text-sm sm:text-base">
              + Add Item
            </button>
          </div>
          {copyMsg && <div className="mt-4 text-sm text-green-300 font-medium bg-green-500/20 p-3 rounded-lg border border-green-500/30">{copyMsg}</div>}
        </div>

        {loading && <div className="text-center text-slate-300 text-lg">Loading...</div>}
        {!loading && filtered.length === 0 && items.length === 0 && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl p-12 text-center text-slate-300 border border-white/20">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-xl">No items yet. Click &apos;Add Item&apos; to get started!</p>
          </div>
        )}
        {!loading && filtered.length === 0 && items.length > 0 && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-xl p-12 text-center text-slate-300 border border-white/20">
            <svg className="w-16 h-16 mx-auto mb-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <p className="text-xl font-semibold mb-2">No vaults found</p>
            <p className="text-sm text-slate-400">No items match &quot;{search}&quot;</p>
            <button 
              onClick={() => setSearch("")}
              className="mt-4 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all text-sm"
            >
              Clear Search
            </button>
          </div>
        )}

        <div className="grid gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg p-4 sm:p-6 hover:shadow-2xl hover:bg-white/15 transition-all border border-white/20 overflow-hidden">
              <div className="flex flex-col lg:flex-row items-start gap-4">
                <div className="flex-1 w-full min-w-0">
                  <h3 className="text-xl sm:text-2xl font-semibold text-white mb-3 break-words">{item.title || "Untitled"}</h3>
                  {item.username && <p className="text-sm text-slate-300 mb-2 flex items-start gap-2">
                    <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    <span className="font-medium flex-shrink-0">Username:</span> 
                    <span className="break-all">{item.username}</span>
                  </p>}
                  {item.url && <p className="text-sm text-slate-300 mb-2 flex items-start gap-2">
                    <svg className="w-4 h-4 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                    </svg>
                    <span className="font-medium flex-shrink-0">URL:</span> 
                    <a href={item.url} target="_blank" className="text-purple-300 hover:text-purple-200 underline break-all">{item.url}</a>
                  </p>}
                  {item.notes && <p className="text-sm text-slate-400 mt-3 bg-white/5 p-3 rounded-lg break-words">{item.notes}</p>}
                </div>
                <div className="flex flex-row lg:flex-col gap-2 w-full lg:w-auto flex-shrink-0">
                  <button onClick={() => copyPassword(item.password)} className="flex-1 lg:flex-none px-3 lg:px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:shadow-lg hover:shadow-green-500/50 transition-all text-xs lg:text-sm font-medium whitespace-nowrap">
                    Copy
                  </button>
                  <button onClick={() => openModal(item)} className="flex-1 lg:flex-none px-3 lg:px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all text-xs lg:text-sm border border-white/20 font-medium whitespace-nowrap">
                    Edit
                  </button>
                  <button onClick={() => deleteItem(item.id)} className="flex-1 lg:flex-none px-3 lg:px-4 py-2 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg hover:shadow-lg hover:shadow-red-500/50 transition-all text-xs lg:text-sm font-medium whitespace-nowrap">
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-2xl w-full p-4 sm:p-6 md:p-8 max-h-[90vh] overflow-y-auto overflow-x-hidden">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">{editingId ? "Edit Item" : "Add Item"}</h2>
            <div className="grid gap-4 sm:gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Title</label>
                <input placeholder="My Account" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full p-3 sm:p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all text-sm sm:text-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Username</label>
                <input placeholder="user@example.com" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full p-3 sm:p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all text-sm sm:text-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Password</label>
                <input placeholder="••••••••••••" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-3 sm:p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all text-sm sm:text-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Generate a strong password</label>
                <PasswordGenerator onCopy={(pwd) => setForm({ ...form, password: pwd })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">URL</label>
                <input placeholder="https://example.com" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="w-full p-3 sm:p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all text-sm sm:text-base" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-200 mb-2">Notes</label>
                <textarea placeholder="Additional information..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full p-3 sm:p-4 bg-white/10 border border-white/20 rounded-xl text-white placeholder-slate-400 focus:ring-2 focus:ring-purple-500 focus:border-transparent backdrop-blur-sm transition-all resize-none text-sm sm:text-base" rows={4} />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6 sm:mt-8">
              <button onClick={saveItem} className="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 sm:py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-purple-500/50 transition-all duration-300 transform hover:scale-[1.02] text-sm sm:text-base">
                {editingId ? "Update" : "Save"}
              </button>
              <button onClick={() => setShowModal(false)} className="flex-1 bg-white/10 text-white py-3 sm:py-4 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-sm sm:text-base">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportExport && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900/95 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4 sm:mb-6">Import / Export</h2>
            
            <div className="space-y-4 sm:space-y-6">
              {/* Export Section */}
              <div className="bg-white/5 p-4 sm:p-6 rounded-2xl border border-white/10">
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-3">Export Vault</h3>
                <p className="text-slate-300 text-xs sm:text-sm mb-3 sm:mb-4">
                  Download all your vault items as a JSON file. This creates an unencrypted backup of your passwords.
                </p>
                <button
                  onClick={handleExport}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-3 sm:py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-green-500/50 transition-all duration-300 transform hover:scale-[1.02] text-sm sm:text-base"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export Vault
                </button>
              </div>

              {/* Import Section */}
              <div className="bg-white/5 p-4 sm:p-6 rounded-2xl border border-white/10">
                <h3 className="text-lg sm:text-xl font-semibold text-white mb-2 sm:mb-3">Import Vault</h3>
                <p className="text-slate-300 text-xs sm:text-sm mb-3 sm:mb-4">
                  Import vault items from a previously exported JSON file. Existing items will not be deleted.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  className="hidden"
                  id="vault-import"
                />
                <label
                  htmlFor="vault-import"
                  className="w-full block text-center bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 sm:py-4 rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all duration-300 transform hover:scale-[1.02] cursor-pointer text-sm sm:text-base"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  Import from File
                </label>
              </div>

              {/* Warning */}
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 sm:p-4">
                <p className="text-yellow-200 text-xs sm:text-sm">
                  <strong>Warning:</strong> Exported files contain unencrypted passwords. Store them securely and delete after use.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowImportExport(false)}
              className="w-full mt-4 sm:mt-6 bg-white/10 text-white py-3 sm:py-4 rounded-xl font-semibold hover:bg-white/20 transition-all border border-white/20 text-sm sm:text-base"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
