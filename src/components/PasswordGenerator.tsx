"use client";
import { useState } from "react";

const lookAlikes = new Set(["0", "O", "I", "l", "1"]);

function randomFrom(str: string) {
  return str[Math.floor(Math.random() * str.length)];
}

export default function PasswordGenerator({ onCopy }: { onCopy?: (s: string) => void }) {
  const [len, setLen] = useState(16);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [useLetters, setUseLetters] = useState(true);
  const [excludeLookAlikes, setExcludeLookAlikes] = useState(true);
  const [pwd, setPwd] = useState("");

  function generate() {
    const nums = "0123456789";
    const syms = "!@#$%^&*()_+[]{}:;<>?,./";
    const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let pool = "";
    if (useLetters) pool += letters;
    if (useNumbers) pool += nums;
    if (useSymbols) pool += syms;
    if (!pool) return setPwd("");

    let out = "";
    while (out.length < len) {
      const ch = randomFrom(pool);
      if (excludeLookAlikes && lookAlikes.has(ch)) continue;
      out += ch;
    }
    setPwd(out);
  }

  async function copy() {
    if (!pwd) return;
    await navigator.clipboard.writeText(pwd);
    if (onCopy) onCopy(pwd);
  }

  return (
    <div className="p-3 sm:p-4 bg-white/5 border border-white/10 rounded-xl backdrop-blur-sm overflow-hidden">
      <div className="flex flex-col gap-2 mb-4">
        <input value={pwd} readOnly className="w-full p-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 font-mono text-xs sm:text-sm overflow-hidden text-ellipsis" placeholder="Generated password" />
        <div className="flex gap-2">
          <button onClick={copy} className="flex-1 px-3 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-all border border-white/20 text-xs sm:text-sm font-medium">Copy</button>
          <button onClick={generate} className="flex-1 px-3 py-2.5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:shadow-lg hover:shadow-purple-500/50 transition-all text-xs sm:text-sm font-medium">Generate</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-3 mb-3 items-center text-sm">
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={useLetters} onChange={() => setUseLetters(!useLetters)} className="w-4 h-4 rounded accent-purple-600" /> 
          Letters
        </label>
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={useNumbers} onChange={() => setUseNumbers(!useNumbers)} className="w-4 h-4 rounded accent-purple-600" /> 
          Numbers
        </label>
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={useSymbols} onChange={() => setUseSymbols(!useSymbols)} className="w-4 h-4 rounded accent-purple-600" /> 
          Symbols
        </label>
      </div>
      <div className="flex flex-col gap-3 text-sm">
        <label className="flex items-center gap-3 text-slate-300">
          <span className="min-w-[60px] flex-shrink-0">Length: {len}</span>
          <input type="range" min={8} max={64} value={len} onChange={(e) => setLen(Number(e.target.value))} className="flex-1 accent-purple-600" />
        </label>
        <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
          <input type="checkbox" checked={excludeLookAlikes} onChange={() => setExcludeLookAlikes(!excludeLookAlikes)} className="w-4 h-4 rounded accent-purple-600 flex-shrink-0" /> 
          <span>Exclude look-alikes (0, O, I, l, 1)</span>
        </label>
      </div>
    </div>
  );
}
