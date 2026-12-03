"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import { useDictionary } from "@/context/LanguageContext";
import type { Dictionary } from "@/lib/i18n";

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

type ErrorMessages = Dictionary["contact"]["form"]["errors"];

const EMPTY_FORM: FormValues = { name: "", email: "", message: "" };

function interpolate(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = values[key];
    return value === undefined ? match : String(value);
  });
}

function validate(values: FormValues, messages: ErrorMessages): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();

  if (name.length === 0) {
    errors.name = messages.nameRequired;
  } else if (name.length > MAX_NAME_LENGTH) {
    errors.name = interpolate(messages.nameMax, { max: MAX_NAME_LENGTH });
  }

  if (email.length === 0) {
    errors.email = messages.emailRequired;
  } else if (email.length > MAX_EMAIL_LENGTH) {
    errors.email = interpolate(messages.emailMax, { max: MAX_EMAIL_LENGTH });
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = messages.emailInvalid;
  }

  if (message.length === 0) {
    errors.message = messages.messageRequired;
  } else if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = interpolate(messages.messageMax, {
      max: MAX_MESSAGE_LENGTH,
    });
  }

  return errors;
}

export default function ContactForm() {
  const form = useDictionary().contact.form;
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

    const nextErrors = validate(values, form.errors);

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
        setFeedback(body?.error ?? form.sendError);
        return;
      }

      setValues(EMPTY_FORM);
      setStatus("success");
      setFeedback(form.success);
    } catch {
      setStatus("error");
      setFeedback(form.networkError);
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
        <label htmlFor="contact-name">{form.name}</label>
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
        <label htmlFor="contact-email">{form.email}</label>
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
        <label htmlFor="contact-message">{form.message}</label>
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
        {isSubmitting ? form.submitting : form.submit}
      </button>

      {status === "success" ? (
        <p
          className="form-feedback form-success"
          data-testid="contact-success"
          role="status"
        >
          {feedback}
        </p>
      ) : null}

      {status === "error" ? (
        <p
          className="form-feedback form-error"
          data-testid="contact-error"
          role="alert"
        >
          {feedback}
        </p>
      ) : null}
    </form>
  );
}
