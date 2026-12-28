"use client";

import { SpamCheck } from "./SpamCheck";
import { useSubmission } from "./useSubmission";

export function VolunteerForm({ siteKey, opportunities = [] }: { siteKey?: string; opportunities?: string[] }) {
  const { status, message, onSubmit } = useSubmission("/api/volunteer", "Thank you. Your interest was saved for the church team.");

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
        <input name="interest" list="serve-options" />
        <datalist id="serve-options">{opportunities.map((o) => <option key={o} value={o} />)}</datalist>
      </label>
      <label>
        Message
        <textarea name="message" />
      </label>
      <SpamCheck siteKey={siteKey} />
      <button className="btn" type="submit" disabled={status === "saving"}>
        {status === "saving" ? "Sending…" : "Submit interest"}
      </button>
      {status === "done" ? <p className="success" role="status">{message}</p> : null}
      {status === "error" ? <p className="error" role="alert">{message}</p> : null}
    </form>
  );
}
