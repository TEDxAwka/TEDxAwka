"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [state, setState] = useState<{ busy: boolean; error: string; success: string }>({ busy: false, error: "", success: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setState({ busy: true, error: "", success: "" });
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form).entries())) });
      const result = await response.json() as { ok?: boolean; error?: string; notificationSent?: boolean };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Your message could not be sent. Please try again.");
      form.reset();
      setState({ busy: false, error: "", success: "Thanks for reaching out. Your message has been received." });
    } catch (error) {
      setState({ busy: false, error: error instanceof Error ? error.message : "Your message could not be sent.", success: "" });
    }
  }

  return <form className="contact-form" onSubmit={submit}>
    <div className="contact-name-fields">
      <label><span className="sr-only">First name</span><input name="firstName" autoComplete="given-name" placeholder="First Name" maxLength={80} required /></label>
      <label><span className="sr-only">Last name</span><input name="lastName" autoComplete="family-name" placeholder="Last Name" maxLength={80} required /></label>
    </div>
    <label><span className="sr-only">Email address</span><input name="email" type="email" autoComplete="email" placeholder="Email Address" maxLength={320} required /></label>
    <div className="contact-name-fields">
      <label><span className="sr-only">Phone number</span><input name="phone" type="tel" autoComplete="tel" placeholder="Phone Number" maxLength={50} /></label>
      <label><span className="sr-only">Subject</span><input name="subject" placeholder="Subject" maxLength={220} /></label>
    </div>
    <label><span className="sr-only">Message</span><textarea name="message" placeholder="Email" rows={5} minLength={5} maxLength={5000} required /></label>
    <label className="contact-honeypot" aria-hidden="true" tabIndex={-1}><span>Website</span><input name="website" autoComplete="off" tabIndex={-1} /></label>
    {state.error ? <p className="contact-form-error" role="alert">{state.error}</p> : null}
    {state.success ? <p className="contact-form-success" role="status">{state.success}</p> : null}
    <button type="submit" disabled={state.busy}>{state.busy ? "Sending…" : "Send Message"}</button>
  </form>;
}
