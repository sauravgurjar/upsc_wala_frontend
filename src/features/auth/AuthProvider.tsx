"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi, type Credentials, type Profile } from "@/lib/api";

type AuthState = { status: "loading" | "guest" | "authenticated"; user: Profile | null; token: string | null; expiresAt: number };
type AuthContextValue = {
  state: AuthState;
  signIn: (credentials: Credentials) => void;
  setUser: (user: Profile) => void;
  signOut: (all?: boolean) => Promise<void>;
  clear: () => void;
};

const guest: AuthState = { status: "guest", user: null, token: null, expiresAt: 0 };
const AuthContext = createContext<AuthContextValue | null>(null);
let refreshPromise: Promise<Credentials> | null = null;

function refreshOnce(): Promise<Credentials> {
  if (!refreshPromise) {
    const pending: Promise<Credentials> = typeof navigator !== "undefined" && "locks" in navigator
      ? new Promise((resolve, reject) => {
          navigator.locks.request("upsc-wala-refresh", () => authApi.refresh().then(resolve, reject)).catch(reject);
        })
      : authApi.refresh();
    refreshPromise = pending.finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ ...guest, status: "loading" });

  const signIn = useCallback((credentials: Credentials) => {
    setState({ status: "authenticated", user: credentials.user, token: credentials.accessToken, expiresAt: Date.now() + credentials.expiresIn * 1000 });
  }, []);
  const clear = useCallback(() => setState(guest), []);
  const setUser = useCallback((user: Profile) => setState((current) => ({ ...current, user })), []);

  useEffect(() => {
    let active = true;
    refreshOnce().then((credentials) => { if (active) signIn(credentials); }).catch(() => { if (active) clear(); });
    return () => { active = false; };
  }, [signIn, clear]);

  useEffect(() => {
    if (state.status !== "authenticated") return;
    const delay = Math.max(0, state.expiresAt - Date.now() - 60_000);
    const timeout = window.setTimeout(() => {
      refreshOnce().then(signIn).catch(clear);
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [state.status, state.expiresAt, signIn, clear]);

  const signOut = useCallback(async (all = false) => {
    let token = state.token;
    if (token && state.expiresAt <= Date.now()) {
      const credentials = await refreshOnce();
      token = credentials.accessToken;
    }
    if (token) await authApi.logout(token, all);
    clear();
  }, [clear, state.token, state.expiresAt]);

  return <AuthContext.Provider value={{ state, signIn, setUser, signOut, clear }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
