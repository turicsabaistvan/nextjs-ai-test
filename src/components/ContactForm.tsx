"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

interface FormValues {
  name: string;
  email: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

type SubmitStatus = "idle" | "submitting" | "success" | "error";

const EMPTY_FORM: FormValues = { name: "", email: "", message: "" };

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length === 0) {
    errors.name = "A név megadása kötelező.";
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = `A név legfeljebb ${MAX_NAME_LENGTH} karakter lehet.`;
  }

  if (email.length === 0) {
    errors.email = "Az e-mail cím megadása kötelező.";
  } else if (email.length > MAX_EMAIL_LENGTH) {
    errors.email = `Az e-mail cím legfeljebb ${MAX_EMAIL_LENGTH} karakter lehet.`;
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Érvényes e-mail címet adj meg.";
  }

  if (message.length === 0) {
    errors.message = "Az üzenet megadása kötelező.";
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Az üzenet legfeljebb ${MAX_MESSAGE_LENGTH} karakter lehet.`;
  }

  return errors;
}

export default function ContactForm() {
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [feedback, setFeedback] = useState("");

  const isSubmitting = status === "submitting";

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;

    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));

    if (status === "success" || status === "error") {
      setStatus("idle");
      setFeedback("");
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validate(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setFeedback("");
      return;
    }

    setErrors({});
    setStatus("submitting");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
        }),
      });

      const body = (await response.json().catch(() => null)) as {
        success?: boolean;
        error?: string;
      } | null;

      if (!response.ok || body?.success !== true) {
        setStatus("error");
        setFeedback(
          body?.error ?? "Az üzenet küldése nem sikerült. Próbáld újra.",
        );
        return;
      }

      setValues(EMPTY_FORM);
      setStatus("success");
      setFeedback("Köszönöm az üzenetet! Hamarosan válaszolok.");
    } catch {
      setStatus("error");
      setFeedback("Hálózati hiba történt. Próbáld újra.");
    }
  }

  return (
    <form
      className="contact-form"
      data-testid="contact-form"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="form-field">
        <label htmlFor="contact-name">Név</label>
        <input
          aria-describedby={errors.name ? "contact-name-error" : undefined}
          aria-invalid={errors.name ? true : undefined}
          autoComplete="name"
          data-testid="contact-input-name"
          id="contact-name"
          name="name"
          onChange={handleChange}
          type="text"
          value={values.name}
        />
        {errors.name ? (
          <p className="field-error" id="contact-name-error">
            {errors.name}
          </p>
        ) : null}
      </div>

      <div className="form-field">
        <label htmlFor="contact-email">E-mail cím</label>
        <input
          aria-describedby={errors.email ? "contact-email-error" : undefined}
          aria-invalid={errors.email ? true : undefined}
          autoComplete="email"
          data-testid="contact-input-email"
          id="contact-email"
          name="email"
          onChange={handleChange}
          type="email"
          value={values.email}
        />
        {errors.email ? (
          <p className="field-error" id="contact-email-error">
            {errors.email}
          </p>
        ) : null}
      </div>

      <div className="form-field">
        <label htmlFor="contact-message">Üzenet</label>
        <textarea
          aria-describedby={
            errors.message ? "contact-message-error" : undefined
          }
          aria-invalid={errors.message ? true : undefined}
          data-testid="contact-input-message"
          id="contact-message"
          name="message"
          onChange={handleChange}
          rows={6}
          value={values.message}
        />
        {errors.message ? (
          <p className="field-error" id="contact-message-error">
            {errors.message}
          </p>
        ) : null}
      </div>

      <button
        className="button button-primary"
        data-testid="contact-submit"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Küldés…" : "Üzenet küldése"}
      </button>

      {status === "success" ? (
        <p className="form-feedback form-success" data-testid="contact-success" role="status">
          {feedback}
        </p>
      ) : null}

      {status === "error" ? (
        <p className="form-feedback form-error" data-testid="contact-error" role="alert">
          {feedback}
        </p>
      ) : null}
    </form>
  );
}
