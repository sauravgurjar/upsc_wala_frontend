"use client";

import { AccountDashboard } from "@/features/account/AccountDashboard";
import { SignIn } from "@/features/auth/SignIn";
import { useAuth } from "@/features/auth/AuthProvider";

export default function AccountPage() {
  const { state } = useAuth();
  if (state.status === "loading") return <main className="boot-screen" role="status"><span className="brand-mark">U<span>.</span></span><p>Opening your workspace…</p></main>;
  return state.status === "authenticated" ? <AccountDashboard /> : <SignIn />;
}
