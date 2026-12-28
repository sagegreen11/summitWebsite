"use client";

import { FormEvent, useState } from "react";

export function PrayerForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/prayer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setMessage(payload.error || "The request could not be saved.");
      return;
    }
    form.reset();
    setStatus("done");
    setMessage("Your prayer request was received. The church team will handle it privately.");
  }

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
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn" type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Sending…" : "Send prayer request"}
      </button>
      {status === "done" ? <p className="success">{message}</p> : null}
      {status === "error" ? <p className="error">{message}</p> : null}
    </form>
  );
}
