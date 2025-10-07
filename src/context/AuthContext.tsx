"use client";
import React, { createContext, useContext, useState } from "react";

type User = { id: string; email: string; cryptoSalt?: number[] } | null;

const AuthContext = createContext<{
  user: User;
  signin: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  signout: () => void;
} | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);

  async function signup(email: string, password: string) {
    const res = await fetch("/api/auth/signup", { method: "POST", body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (data.ok) {
      // auto-login after signup (simple)
      await signin(email, password);
    } else {
      throw new Error(data.error || "Signup failed");
    }
  }

  async function signin(email: string, password: string) {
    const res = await fetch("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    const data = await res.json();
    if (data.ok) {
      setUser({ id: data.id, email, cryptoSalt: data.cryptoSalt });
    } else {
      throw new Error(data.error || "Login failed");
    }
  }

  function signout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signin, signup, signout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
