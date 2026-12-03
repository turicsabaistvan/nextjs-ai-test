"use client";

import ContactForm from "@/components/ContactForm";
import { useDictionary } from "@/context/LanguageContext";
import { reveal } from "@/lib/motion";

interface ContactDetail {
  label: string;
  value: string;
  href?: string;
  testId: string;
}

export default function ContactContent() {
  const contact = useDictionary().contact;
  const details: ContactDetail[] = [
    {
      label: contact.details.email,
      value: "contact@turicsaba.hu",
      href: "mailto:contact@turicsaba.hu",
      testId: "contact-email",
    },
    {
      label: contact.details.phone,
      value: "+36 20 433 71 95",
      href: "tel:+36204337195",
      testId: "contact-phone",
    },
    {
      label: contact.details.location,
      value: contact.locationValue,
      testId: "contact-location",
    },
    {
      label: contact.details.cv,
      value: "cv.turicsaba.hu",
      href: "https://cv.turicsaba.hu",
      testId: "contact-cv",
    },
  ];

  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow" {...reveal("hero", 40)}>
          {contact.eyebrow}
        </p>
        <h1 data-testid="contact-heading" {...reveal("hero", 120)}>
          {contact.heading}
        </h1>
        <p className="lede" {...reveal("hero", 200)}>
          {contact.lede}
        </p>
      </header>

      <div className="contact-layout">
        <section aria-labelledby="details-heading" className="section">
          <h2 id="details-heading" {...reveal("clip")}>
            {contact.detailsHeading}
          </h2>
          <dl className="contact-details">
            {details.map((detail, index) => (
              <div
                className="contact-detail"
                key={detail.testId}
                {...reveal("up", index * 70)}
              >
                <dt>{detail.label}</dt>
                <dd data-testid={detail.testId}>
                  {detail.href ? (
                    <a href={detail.href}>{detail.value}</a>
                  ) : (
                    detail.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="form-heading"
          className="section"
          {...reveal("scale", 120)}
        >
          <h2 id="form-heading">{contact.formHeading}</h2>
          <ContactForm />
        </section>
      </div>
    </div>
  );
}
