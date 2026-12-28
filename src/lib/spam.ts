import { assertSameOrigin } from "./auth";
import { bad, clean, clientKey, rateLimit, readJson } from "./guard";

type Check = { body: Record<string, unknown> } | { response: Response };

export async function screenSubmission(request: Request, form: string): Promise<Check> {
  const originError = assertSameOrigin(request);
  if (originError) return { response: originError };
  const body = await readJson(request, 16_000);
  if (!body) return { response: bad("Invalid request") };

  // Bots fill the hidden field or submit instantly; accept silently and drop.
  if (clean(body.company, 80)) return { response: Response.json({ ok: true }) };
  const elapsed = Number(body.elapsed_ms);
  if (!Number.isFinite(elapsed) || elapsed < 1500) {
    return { response: bad("Please take a moment to review your message and submit again.") };
  }

  if (!(await rateLimit(`${form}:${clientKey(request)}`, 5, 600))) {
    return { response: bad("Too many submissions. Please wait a few minutes and try again.", 429) };
  }
  if (!(await rateLimit(`${form}:global`, 200, 3600))) {
    return { response: bad("This form is busy right now. Please try again later.", 429) };
  }

  const text = Object.values(body).filter((v) => typeof v === "string").join(" ");
  const links = text.match(/https?:\/\/|www\./gi)?.length ?? 0;
  if (links > 2) return { response: bad("Please remove extra links from your message.") };

  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (secret) {
    const token = clean(body.turnstile, 4096);
    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    })
      .then((r) => r.json() as Promise<{ success?: boolean }>)
      .catch(() => ({ success: false }));
    if (!result.success) return { response: bad("Please complete the verification check.") };
  }
  return { body };
}
