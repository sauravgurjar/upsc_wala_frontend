"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface GoogleCredentialResponse { credential?: string }
interface GoogleIdentityClient {
  initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void; ux_mode: "popup"; auto_select: false }) => void;
  renderButton: (element: HTMLElement, options: { theme: "outline"; size: "large"; shape: "rectangular"; text: "continue_with"; width: number }) => void;
}

declare global {
  interface Window { google?: { accounts: { id: GoogleIdentityClient } } }
}

export function GoogleSignInButton({ onCredential, onError, disabled }: { onCredential: (token: string) => void; onError: (message: string) => void; disabled: boolean }) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ready || !clientId || !container.current || !window.google?.accounts?.id) return;
    const target = container.current;
    target.replaceChildren();
    window.google.accounts.id.initialize({
      client_id: clientId,
      ux_mode: "popup",
      auto_select: false,
      callback: (response) => {
        if (response.credential) onCredential(response.credential);
        else onError("Google did not return a sign-in credential. Please try again.");
      },
    });
    window.google.accounts.id.renderButton(target, {
      theme: "outline",
      size: "large",
      shape: "rectangular",
      text: "continue_with",
      width: Math.min(Math.floor(target.getBoundingClientRect().width), 400),
    });
  }, [ready, clientId, onCredential, onError]);

  if (!clientId) return null;
  return <div className="google-option"><div className="auth-divider"><span>or continue with</span></div>
    <div className={`google-button ${disabled ? "disabled" : ""}`} ref={container} aria-label="Continue with Google" />
    <Script src="https://accounts.google.com/gsi/client" strategy="afterInteractive" onReady={() => setReady(true)} onError={() => onError("Google sign-in could not load. Try email sign-in instead.")} />
  </div>;
}
