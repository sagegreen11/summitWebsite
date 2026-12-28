"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

export function useSubmission(endpoint: string, success: string) {
  const [status, setStatus] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const opened = useRef(0);
  useEffect(() => {
    opened.current = Date.now();
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    const form = event.currentTarget;
    const data: Record<string, unknown> = Object.fromEntries(new FormData(form).entries());
    data.elapsed_ms = Date.now() - opened.current;
    data.turnstile = data["cf-turnstile-response"] ?? "";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(data),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setStatus("error");
        setMessage(payload.error || "Your message could not be sent. Please try again.");
        return;
      }
      form.reset();
      setStatus("done");
      setMessage(success);
    } catch {
      setStatus("error");
      setMessage("Your message could not be sent. Check your connection and try again.");
    }
  }
  return { status, message, onSubmit };
}
