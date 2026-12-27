"use client";

import { FormEvent, useCallback, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Mail, ShieldCheck } from "lucide-react";
import { ApiError, authApi } from "@/lib/api";
import { useAuth } from "./AuthProvider";
import { GoogleSignInButton } from "./GoogleSignInButton";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function emailFromGoogleCredential(token: string): string | null {
  try {
    const payload: unknown = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (typeof payload === "object" && payload !== null && "email" in payload && typeof payload.email === "string" && emailPattern.test(payload.email)) return payload.email;
  } catch { /* The API remains the authority for token validity. */ }
  return null;
}

export function SignIn() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "link-confirm" | "link-code">("email");
  const [googleToken, setGoogleToken] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");
  const googleBusy = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const handleGoogleError = useCallback((message: string) => setError(message), []);
  const handleGoogleCredential = useCallback(async (idToken: string) => {
    if (googleBusy.current) return;
    googleBusy.current = true;
    setBusy(true); setError(""); setNotice("");
    try { signIn(await authApi.signInGoogle(idToken)); }
    catch (cause) {
      if (cause instanceof ApiError && cause.code === "IDENTITY_UNAVAILABLE") {
        const linkedEmail = emailFromGoogleCredential(idToken);
        if (linkedEmail) {
          setGoogleToken(idToken);
          setGoogleEmail(linkedEmail);
          setStep("link-confirm");
        } else setError("We couldn't read the Google account email. Try email sign-in instead.");
      } else setError(cause instanceof Error ? cause.message : "Google sign-in failed. Please try again.");
    } finally { googleBusy.current = false; setBusy(false); }
  }, [signIn]);

  function cancelLink() {
    setGoogleToken(""); setGoogleEmail(""); setCode(""); setError(""); setNotice(""); setStep("email");
  }

  async function sendLinkCode() {
    setError(""); setNotice(""); setBusy(true);
    try {
      await authApi.sendCode(googleEmail);
      setStep("link-code");
      setNotice("If this address can receive mail, a six-digit code is on its way.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not send the code."); }
    finally { setBusy(false); }
  }

  async function submitLinkCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code from your email."); return; }
    if (!googleToken) { setError("Your Google sign-in expired. Please start again."); return; }
    setBusy(true);
    try { signIn(await authApi.linkGoogle(googleToken, code)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not connect the accounts."); }
    finally { setBusy(false); }
  }

  async function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setNotice("");
    const normalized = email.trim().toLowerCase();
    if (!emailPattern.test(normalized) || normalized.length > 254) { setError("Enter a valid email address."); return; }
    setBusy(true);
    try {
      await authApi.sendCode(normalized);
      setEmail(normalized);
      setStep("code");
      setNotice("If this address can receive mail, a six-digit code is on its way.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not send the code."); }
    finally { setBusy(false); }
  }

  async function submitCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit code from your email."); return; }
    setBusy(true);
    try { signIn(await authApi.verifyCode(email, code)); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not verify the code."); }
    finally { setBusy(false); }
  }

  async function resend() {
    setError(""); setNotice(""); setBusy(true);
    try {
      await authApi.sendCode(step === "link-code" ? googleEmail : email, true);
      setCode(""); setNotice("A new code has been requested. Previous codes no longer work.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not resend the code."); }
    finally { setBusy(false); }
  }

  return <div className="signin-shell">
    <section className="brand-panel" aria-label="About UPSC Wala">
      <Link href="/" className="wordmark" aria-label="UPSC Wala home"><span className="brand-mark">U<span>.</span></span><span>UPSC WALA</span></Link>
      <div className="brand-copy"><span className="eyebrow light">YOUR PREPARATION, YOUR SPACE</span><h1>Stay focused on<br /><em>what matters.</em></h1><p>A simple, secure home for your UPSC journey. Sign in and pick up right where you left off.</p></div>
      <div className="brand-footer"><div className="footer-icon"><ShieldCheck size={22} /></div><span>Private by design. Yours to control.</span></div>
      <div className="brand-orbit orbit-one" aria-hidden="true" /><div className="brand-orbit orbit-two" aria-hidden="true" />
    </section>
    <main className="signin-main"><Link href="/" className="mobile-wordmark wordmark" aria-label="UPSC Wala home"><span className="brand-mark">U<span>.</span></span><span>UPSC WALA</span></Link>
      <div className="form-wrap"><div className="form-step">{step === "email" || step === "link-confirm" ? "01" : "02"} <span>/</span> 02 &nbsp;·&nbsp; ACCOUNT ACCESS</div>
        {step === "email" ? <><div className="heading-icon"><Mail size={24} /></div><h2>Welcome back</h2><p className="intro">Enter your email to get a secure sign-in code. No password to remember.</p>
          <form onSubmit={submitEmail} noValidate><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? "form-error" : undefined} />
            {error && <p className="form-error" id="form-error" role="alert">{error}</p>}
            <button className="button primary full" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18} /> Sending code</> : <>Continue with email <ArrowRight size={18} /></>}</button></form>
          <GoogleSignInButton onCredential={handleGoogleCredential} onError={handleGoogleError} disabled={busy} />
          <div className="privacy-note"><ShieldCheck size={18} /><span>We&apos;ll only use your email for account access.</span></div></> : null}
        {step === "code" && <><button className="text-button back" type="button" onClick={() => { setStep("email"); setError(""); setNotice(""); setCode(""); }}><ArrowLeft size={17} /> Change email</button>
          <div className="heading-icon"><Mail size={24} /></div><h2>Check your inbox</h2><p className="intro">Enter the six-digit code sent to <strong>{email}</strong>.</p>
          <form onSubmit={submitCode} noValidate><label htmlFor="code">Verification code</label><input id="code" className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? "form-error" : undefined} />
            {error && <p className="form-error" id="form-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status"><Check size={16} />{notice}</p>}
            <button className="button primary full" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18} /> Verifying</> : <>Verify and sign in <ArrowRight size={18} /></>}</button></form>
          <p className="resend-line">Didn&apos;t get it? <button className="text-button" onClick={resend} type="button" disabled={busy}>Request a new code</button></p></>}
        {step === "link-confirm" && <><button className="text-button back" type="button" onClick={cancelLink}><ArrowLeft size={17} /> Back to sign in</button><div className="heading-icon"><ShieldCheck size={24} /></div><h2>Connect your account</h2><p className="intro">An account already uses <strong>{googleEmail}</strong>. To connect Google, confirm you own this email with a fresh code.</p><div className="link-consent">Connecting lets you sign in to this account with either Google or an email code.</div>{error && <p className="form-error" role="alert">{error}</p>}<button className="button primary full" type="button" onClick={() => void sendLinkCode()} disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18} /> Sending code</> : <>Send code to connect <ArrowRight size={18} /></>}</button><p className="resend-line">Prefer email? <button className="text-button" type="button" onClick={() => { setEmail(googleEmail); cancelLink(); }}>Use email sign-in</button></p></>}
        {step === "link-code" && <><button className="text-button back" type="button" onClick={cancelLink}><ArrowLeft size={17} /> Cancel linking</button><div className="heading-icon"><Mail size={24} /></div><h2>Confirm it&apos;s you</h2><p className="intro">Enter the fresh code sent to <strong>{googleEmail}</strong> to connect your Google account.</p><form onSubmit={submitLinkCode} noValidate><label htmlFor="link-code">Verification code</label><input id="link-code" className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} placeholder="000000" disabled={busy} aria-invalid={Boolean(error)} aria-describedby={error ? "link-error" : undefined} />{error && <p className="form-error" id="link-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status"><Check size={16} />{notice}</p>}<button className="button primary full" type="submit" disabled={busy}>{busy ? <><LoaderCircle className="spin" size={18} /> Connecting</> : <>Connect and sign in <ArrowRight size={18} /></>}</button></form><p className="resend-line">Didn&apos;t get it? <button className="text-button" onClick={resend} type="button" disabled={busy}>Request a new code</button></p></>}
      </div><p className="signin-footer">© {new Date().getFullYear()} UPSC Wala</p>
    </main>
  </div>;
}
