"use client";

import { useState, type FormEvent } from "react";

export function NewsletterForm() {
  const [state, setState] = useState({ busy: false, error: "", success: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true, error: "", success: "" });
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries())),
      });
      const result = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Signup could not be completed.");
      form.reset();
      setState({ busy: false, error: "", success: "You’re on the list. Thanks for subscribing." });
    } catch (error) {
      setState({ busy: false, error: error instanceof Error ? error.message : "Signup could not be completed.", success: "" });
    }
  }

  return (
    <form className="newsletter-form" onSubmit={submit}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" name="email" type="email" autoComplete="email" placeholder="Your email address" maxLength={320} required />
      <label className="newsletter-honeypot" aria-hidden="true" tabIndex={-1}>
        <span>Website</span><input name="website" autoComplete="off" tabIndex={-1} />
      </label>
      <button type="submit" disabled={state.busy}>{state.busy ? "Joining…" : "Stay in the loop"}</button>
      {state.error ? <p className="newsletter-error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="newsletter-success" role="status">{state.success}</p> : null}
    </form>
  );
}
