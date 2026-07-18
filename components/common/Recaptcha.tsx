"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    grecaptcha?: {
      render: (
        container: HTMLElement,
        params: { sitekey: string; callback: (token: string) => void; "expired-callback"?: () => void }
      ) => number;
      reset: (widgetId?: number) => void;
    };
    onRecaptchaApiLoad?: () => void;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

/**
 * Uncontrolled Google reCAPTCHA v2 checkbox. Pass a changing `resetKey` to
 * force a full remount (fresh widget) instead of imperatively resetting via
 * a ref — keeps this safe to call from inside RHF's handleSubmit callback.
 */
export function Recaptcha({ onChange, resetKey }: { onChange: (token: string | null) => void; resetKey?: number }) {
  return <RecaptchaWidget key={resetKey} onChange={onChange} />;
}

function RecaptchaWidget({ onChange }: { onChange: (token: string | null) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<number | null>(null);
  const [apiReady, setApiReady] = useState(false);

  useEffect(() => {
    if (!apiReady || !containerRef.current || !window.grecaptcha || !SITE_KEY) return;
    if (widgetId.current !== null) return;
    widgetId.current = window.grecaptcha.render(containerRef.current, {
      sitekey: SITE_KEY,
      callback: (token) => onChange(token),
      "expired-callback": () => onChange(null),
    });
  }, [apiReady, onChange]);

  if (!SITE_KEY) {
    return (
      <p className="rounded-lg border border-warning-300 bg-warning-50 px-4 py-3 text-sm text-warning-600 dark:border-warning-800 dark:bg-warning-500/10 dark:text-warning-400">
        reCAPTCHA belum dikonfigurasi (NEXT_PUBLIC_RECAPTCHA_SITE_KEY kosong).
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://www.google.com/recaptcha/api.js?onload=onRecaptchaApiLoad&render=explicit"
        strategy="afterInteractive"
        onReady={() => {
          window.onRecaptchaApiLoad = () => setApiReady(true);
          if (window.grecaptcha) setApiReady(true);
        }}
      />
      <div ref={containerRef} />
    </>
  );
}
