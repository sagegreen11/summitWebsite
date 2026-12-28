"use client";

import Script from "next/script";

export function SpamCheck({ siteKey }: { siteKey?: string }) {
  return (
    <>
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {siteKey ? (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
          <div className="cf-turnstile" data-sitekey={siteKey} />
        </>
      ) : null}
    </>
  );
}
