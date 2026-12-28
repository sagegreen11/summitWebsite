"use client";

import { SpamCheck } from "./SpamCheck";
import { useSubmission } from "./useSubmission";

export function PrayerForm({ siteKey }: { siteKey?: string }) {
  const { status, message, onSubmit } = useSubmission("/api/prayer", "Your prayer request was received. The church team will handle it privately.");

  return (
    <form className="form" onSubmit={onSubmit}>
      <label>
        Name (optional)
        <input name="name" autoComplete="name" />
      </label>
      <label>
        Contact information (optional)
        <input name="contact" autoComplete="email" />
        <span className="help">Email or phone, if you would like the church to follow up.</span>
      </label>
      <label>
        Prayer request
        <textarea name="request" required minLength={8} />
      </label>
      <label style={{ gridTemplateColumns: "auto 1fr", alignItems: "start" }}>
        <input name="share_consent" type="checkbox" value="yes" />
        <span>
          I consent to this request being shared with the church prayer team. It will not be posted publicly on this website.
        </span>
      </label>
      <SpamCheck siteKey={siteKey} />
      <button className="btn" type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Sending…" : "Send prayer request"}
      </button>
      {status === "done" ? <p className="success" role="status">{message}</p> : null}
      {status === "error" ? <p className="error" role="alert">{message}</p> : null}
    </form>
  );
}
