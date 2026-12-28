"use client";

import { FormEvent, useState } from "react";

export function VolunteerForm() {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/volunteer", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    });
    const payload = (await response.json()) as { error?: string };
    if (!response.ok) {
      setStatus("error");
      setMessage(payload.error || "The form could not be saved.");
      return;
    }
    form.reset();
    setStatus("done");
    setMessage("Thank you. Your interest was saved for the church team.");
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <label>
        Name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Phone (optional)
        <input name="phone" autoComplete="tel" />
      </label>
      <label>
        Area of interest
        <input name="interest" />
      </label>
      <label>
        Message
        <textarea name="message" />
      </label>
      <label className="hp" aria-hidden="true">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <button className="btn" type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Sending…" : "Submit interest"}
      </button>
      {status === "done" ? <p className="success">{message}</p> : null}
      {status === "error" ? <p className="error">{message}</p> : null}
    </form>
  );
}
