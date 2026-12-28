"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { services } from "@/constants/services";
import { email } from "@/constants/navigation";

const fallback =
  "I couldn’t confirm delivery. Your draft is still here. Please try again or email me directly.";

export default function Inquiry() {
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const project = useRef<HTMLSelectElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const deliveryError = useRef<HTMLParagraphElement>(null);
  const name = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (error) deliveryError.current?.focus();
  }, [error]);

  useEffect(() => {
    if (sent) {
      confirmation.current?.focus();
    } else {
      const type = new URLSearchParams(window.location.search).get("project");
      if (project.current && type && Object.hasOwn(services, type))
        project.current.value = type;
    }
  }, [sent]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    for (const key of ["name", "goals"]) {
      const field = form.elements.namedItem(key) as
        HTMLInputElement | HTMLTextAreaElement;
      if (!field.value.trim()) {
        field.setCustomValidity("Please enter a value.");
        field.reportValidity();
        return;
      }
    }
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(data)),
        signal: AbortSignal.timeout(30000),
      });
      const result = await response.json();
      if (response.ok && result.ok === true) {
        setSent(true);
      } else {
        setError(
          response.status === 429
            ? "Please wait ten minutes before retrying, or email me directly."
            : response.status === 400
              ? "Check your name, email and project details, then try again."
              : fallback,
        );
      }
    } catch {
      setError(fallback);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="inquiry">
      {sent ? (
        <div
          id="confirmation"
          tabIndex={-1}
          ref={confirmation}
          role="status"
          aria-labelledby="confirmation-title"
          aria-describedby="confirmation-detail"
        >
          <div className="kicker" id="confirmation-title">
            Inquiry sent
          </div>
          <h3>Thanks for the Details.</h3>
          <p id="confirmation-detail">I’ll follow up by email.</p>
          <button
            className="button"
            type="button"
            onClick={() => {
              setSent(false);
              requestAnimationFrame(() => name.current?.focus());
            }}
          >
            Send another inquiry
          </button>
        </div>
      ) : (
        <form
          method="post"
          action="/api/inquiry"
          id="inquiry"
          onSubmit={submit}
          aria-busy={sending}
        >
          <input
            name="website"
            type="text"
            hidden
            autoComplete="off"
            tabIndex={-1}
            aria-label="Leave blank"
          />
          <div className="fields">
            <label>
              Your name
              <input
                name="name"
                ref={name}
                autoComplete="name"
                required
                maxLength={100}
                placeholder="Full name"
                readOnly={sending}
                onInput={(e) => e.currentTarget.setCustomValidity("")}
              />
            </label>
            <label>
              Email
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@company.com"
                readOnly={sending}
              />
            </label>
            <label className="full">
              Project type
              <select name="type" ref={project} disabled={sending}>
                <option value="">I’m not sure yet</option>
                {Object.values(services).map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
                <option value="mix">A mix of services</option>
              </select>
            </label>
            <label className="full">
              Project goals
              <textarea
                name="goals"
                required
                maxLength={4000}
                rows={4}
                placeholder="What would you like to change or build?"
                readOnly={sending}
                onInput={(e) => e.currentTarget.setCustomValidity("")}
              />
            </label>
            <label>
              <span>
                Budget range <small>Optional</small>
              </span>
              <input
                name="budget"
                maxLength={85}
                placeholder="Rough range or flexible"
                readOnly={sending}
              />
            </label>
            <label>
              <span>
                Timeline <small>Optional</small>
              </span>
              <input
                name="timeline"
                maxLength={100}
                placeholder="Target date or flexible"
                readOnly={sending}
              />
            </label>
          </div>
          <div className="form-end">
            <button className="button" type="submit" disabled={sending}>
              {sending ? "Sending…" : "Send project inquiry"}
            </button>
            <p className="disclaimer">
              Your details go directly to my inbox so I can respond to your
              inquiry.
            </p>
          </div>
          {error && (
            <p
              role="alert"
              ref={deliveryError}
              tabIndex={-1}
              aria-labelledby="delivery-message"
            >
              <span id="delivery-message">{error}</span>{" "}
              <a href={"mailto:" + email}>{email}</a>
            </p>
          )}
        </form>
      )}
      <noscript>
        <style>{"#inquiry{display:none}"}</style>
        <p>
          Use the email link to discuss your project, or enable JavaScript to
          send the form.
        </p>
      </noscript>
    </div>
  );
}
