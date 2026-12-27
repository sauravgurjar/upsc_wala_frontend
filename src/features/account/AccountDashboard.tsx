"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, ChevronRight, CircleHelp, Laptop, LoaderCircle, LogOut, Menu, MonitorSmartphone, ShieldCheck, Smartphone, UserRound, X } from "lucide-react";
import { authApi, type Device } from "@/lib/api";
import { useAuth } from "@/features/auth/AuthProvider";

type Tab = "overview" | "profile" | "security";
const tabs: { id: Tab; label: string; icon: typeof UserRound }[] = [
  { id: "overview", label: "Overview", icon: Laptop },
  { id: "profile", label: "My profile", icon: UserRound },
  { id: "security", label: "Security & devices", icon: ShieldCheck },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}

export function AccountDashboard() {
  const { state, setUser, signOut, clear } = useAuth();
  const user = state.user!;
  const token = state.token!;
  const [tab, setTab] = useState<Tab>("overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [name, setName] = useState(user.name ?? "");
  const [devices, setDevices] = useState<Device[]>([]);
  const [devicesStatus, setDevicesStatus] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const [activeDevice, setActiveDevice] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDevices = useCallback(async () => {
    setDevicesStatus("loading");
    try { setDevices(await authApi.devices(token)); setDevicesStatus("ready"); }
    catch { setDevicesStatus("error"); }
  }, [token]);

  useEffect(() => {
    let active = true;
    authApi.devices(token).then((list) => { if (active) { setDevices(list); setDevicesStatus("ready"); } })
      .catch(() => { if (active) setDevicesStatus("error"); });
    return () => { active = false; };
  }, [token]);

  function navigate(next: Tab) { setTab(next); setMenuOpen(false); setError(""); setMessage(""); }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 100 || /[<>\p{Cc}]/u.test(trimmed)) { setError("Use 1–100 characters without angle brackets or control characters."); return; }
    setBusy(true);
    try { setUser(await authApi.updateName(token, trimmed)); setMessage("Your profile has been updated."); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not save your profile."); }
    finally { setBusy(false); }
  }

  async function revokeDevice(id: string) {
    if (!window.confirm("Sign out this device? It will need a new code to sign in again.")) return;
    setActiveDevice(id); setError(""); setMessage("");
    try {
      await authApi.revoke(token, id);
      if (currentSessionId(token) === id) { clear(); return; }
      setDevices((current) => current.filter((device) => device.id !== id));
      setMessage("Device signed out.");
    }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not sign out this device."); }
    finally { setActiveDevice(null); }
  }

  async function handleLogout(all = false) {
    if (all && !window.confirm("Sign out every device, including this one?")) return;
    setBusy(true); setError("");
    try { await signOut(all); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not sign out. Try again."); setBusy(false); }
  }

  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? "open" : ""}`} aria-label="Main navigation">
      <div className="sidebar-top"><div className="wordmark"><span className="brand-mark">U<span>.</span></span><span>UPSC WALA</span></div><button className="icon-button close-menu" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={21} /></button></div>
      <div className="workspace-label">YOUR WORKSPACE</div><nav aria-label="Account sections">{tabs.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => navigate(id)} className={`nav-item ${tab === id ? "active" : ""}`} aria-current={tab === id ? "page" : undefined}><Icon size={19} />{label}{tab === id && <span className="active-dot" />}</button>)}</nav>
      <div className="sidebar-bottom"><div className="support-tile"><CircleHelp size={19} /><div><strong>Need help?</strong><span>Contact us at support@upscwala.com</span></div></div><button className="sidebar-user" onClick={() => navigate("profile")}><span className="avatar small">{(user.name ?? user.email).charAt(0).toUpperCase()}</span><span className="user-ident"><strong>{user.name ?? "My account"}</strong><small>{user.email}</small></span><ChevronRight size={18} /></button></div>
    </aside>
    {menuOpen && <button className="menu-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <div className="main-area"><header className="topbar"><button className="icon-button menu-trigger" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={22} /></button><div className="breadcrumb">Workspace <ChevronRight size={15} /> <strong>{tabs.find((item) => item.id === tab)?.label}</strong></div><div className="topbar-right"><span className="secure-pill"><ShieldCheck size={15} /> Secure account</span><span className="avatar top-avatar">{(user.name ?? user.email).charAt(0).toUpperCase()}</span></div></header>
      <main className="content">
        {tab === "overview" && <><div className="page-heading"><span className="eyebrow">GOOD TO HAVE YOU HERE</span><h1>Welcome{user.name ? `, ${user.name.split(" ")[0]}` : " back"}<span className="heading-period">.</span></h1><p>Your account is ready. Keep your details current and review where you&apos;re signed in.</p></div>
          <div className="hero-card"><div className="hero-text"><span className="hero-kicker">YOUR UPSC WALA ACCOUNT</span><h2>One place for your<br />preparation journey.</h2><p>Everything you need to manage your access, all in a calm and focused space.</p><button className="button light" onClick={() => navigate("profile")}>View my profile <ArrowRight size={17} /></button></div><div className="hero-art" aria-hidden="true"><div className="art-ring ring-a" /><div className="art-ring ring-b" /><div className="art-core">U<span>.</span></div></div></div>
          <div className="section-heading"><h2>Account at a glance</h2><p>Keep your information and devices up to date.</p></div><div className="quick-grid"><button className="quick-card" onClick={() => navigate("profile")}><span className="quick-icon sage"><UserRound size={22} /></span><span className="quick-body"><strong>My profile</strong><small>{user.email}</small></span><ArrowRight size={18} /></button><button className="quick-card" onClick={() => navigate("security")}><span className="quick-icon sand"><MonitorSmartphone size={22} /></span><span className="quick-body"><strong>Security & devices</strong><small>{devicesStatus === "ready" ? `${devices.length} active ${devices.length === 1 ? "device" : "devices"}` : "Manage your sessions"}</small></span><ArrowRight size={18} /></button></div>
          <div className="quiet-note"><ShieldCheck size={19} /><span>Your account uses passwordless email sign-in to help keep access simple and secure.</span></div></>}
        {tab === "profile" && <><div className="page-heading"><span className="eyebrow">ACCOUNT DETAILS</span><h1>My profile<span className="heading-period">.</span></h1><p>Keep the name associated with your account up to date.</p></div><section className="panel profile-panel"><div className="panel-header"><div><h2>Personal information</h2><p>The details we use to identify your account.</p></div><span className="panel-icon"><UserRound size={22} /></span></div><div className="profile-avatar-row"><span className="avatar large">{(user.name ?? user.email).charAt(0).toUpperCase()}</span><div><strong>{user.name ?? "Your account"}</strong><span>{user.email}</span></div></div><form onSubmit={saveProfile} noValidate><div className="field"><label htmlFor="display-name">Display name</label><input id="display-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} disabled={busy} aria-invalid={Boolean(error)} aria-describedby="name-help" /><small id="name-help">This is how your name appears in your workspace.</small></div><div className="field"><label htmlFor="account-email">Email address</label><input id="account-email" value={user.email} readOnly aria-describedby="email-help" /><small id="email-help">Your email is used to sign in and can&apos;t be changed here.</small></div>{error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status"><Check size={16} />{message}</p>}<div className="form-actions"><button className="button primary" type="submit" disabled={busy || name.trim() === (user.name ?? "")}>{busy ? <><LoaderCircle size={17} className="spin" /> Saving</> : "Save changes"}</button></div></form></section></>}
        {tab === "security" && <><div className="page-heading"><span className="eyebrow">ACCOUNT SECURITY</span><h1>Security & devices<span className="heading-period">.</span></h1><p>Review the devices with access to your account and sign out when needed.</p></div><section className="panel"><div className="panel-header"><div><h2>Active devices</h2><p>Sessions stay active for up to 30 days.</p></div><span className="panel-icon"><MonitorSmartphone size={22} /></span></div>
          {devicesStatus === "loading" && <div className="devices-state" role="status"><LoaderCircle className="spin" size={20} /> Loading devices…</div>}
          {devicesStatus === "error" && <div className="devices-state error-state"><span>Couldn&apos;t load your devices.</span><button className="button secondary" onClick={() => void loadDevices()}>Try again</button></div>}
          {devicesStatus === "ready" && (devices.length ? <div className="device-list">{devices.map((device) => <div className="device-row" key={device.id}><span className="device-icon">{device.device.toLowerCase().includes("mobile") ? <Smartphone size={22} /> : <Laptop size={22} />}</span><div className="device-info"><strong>{device.device}</strong><small>Last active {formatDate(device.lastUsedAt)} · Expires {formatDate(device.expiresAt)}</small></div><button className="button subtle" disabled={activeDevice === device.id} onClick={() => void revokeDevice(device.id)}>{activeDevice === device.id ? "Signing out…" : "Sign out"}</button></div>)}</div> : <div className="devices-state">No active devices found.</div>)}
          {error && <p className="form-error" role="alert">{error}</p>}{message && <p className="form-success" role="status"><Check size={16} />{message}</p>}</section><section className="panel signout-panel"><div><h2>Sign out</h2><p>End this session or sign out everywhere to protect your account.</p></div><div className="signout-actions"><button className="button secondary" onClick={() => void handleLogout()} disabled={busy}><LogOut size={17} /> Sign out here</button><button className="button danger" onClick={() => void handleLogout(true)} disabled={busy}>Sign out everywhere</button></div></section><div className="quiet-note"><ShieldCheck size={19} /><span>See an unfamiliar device? Sign it out and request a fresh code for your email.</span></div></>}
      </main><footer className="app-footer">© {new Date().getFullYear()} UPSC Wala <span>Built for a focused journey.</span></footer></div>
  </div>;
}

function currentSessionId(token: string): string | null {
  try {
    const payload: unknown = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload === "object" && payload !== null && "sid" in payload && typeof payload.sid === "string") return payload.sid;
  } catch { /* A malformed token cannot identify the current session. */ }
  return null;
}
