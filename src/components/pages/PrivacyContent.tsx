"use client";

import { useDictionary } from "@/context/LanguageContext";

const CONTACT_EMAIL = "contact@turicsaba.hu";

export default function PrivacyContent() {
  const privacy = useDictionary().privacy;

  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow">{privacy.eyebrow}</p>
        <h1 data-testid="privacy-heading">{privacy.heading}</h1>
        <p className="lede">{privacy.lede}</p>
      </header>

      <div className="prose">
        <section aria-labelledby="controller-heading" className="section">
          <h2 id="controller-heading">{privacy.controllerHeading}</h2>
          <p>
            {privacy.controllerBefore}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {privacy.controllerAfter}
          </p>
        </section>

        <section aria-labelledby="data-heading" className="section">
          <h2 id="data-heading">{privacy.dataHeading}</h2>
          <p>{privacy.dataText}</p>
        </section>

        <section aria-labelledby="retention-heading" className="section">
          <h2 id="retention-heading">{privacy.retentionHeading}</h2>
          <p>{privacy.retentionText}</p>
        </section>

        <section aria-labelledby="rights-heading" className="section">
          <h2 id="rights-heading">{privacy.rightsHeading}</h2>
          <p>
            {privacy.rightsBefore}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {privacy.rightsAfter}
          </p>
        </section>

        <section aria-labelledby="contact-heading" className="section">
          <h2 id="contact-heading">{privacy.contactHeading}</h2>
          <p>
            {privacy.contactBefore}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            {privacy.contactAfter}
          </p>
        </section>
      </div>
    </div>
  );
}
