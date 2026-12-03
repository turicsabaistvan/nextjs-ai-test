"use client";

import { useDictionary } from "@/context/LanguageContext";

export default function ImpresszumContent() {
  const impresszum = useDictionary().impresszum;
  const { labels, values } = impresszum;

  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow">{impresszum.eyebrow}</p>
        <h1 data-testid="impresszum-heading">{impresszum.heading}</h1>
        <p className="lede">{impresszum.lede}</p>
      </header>

      <section aria-labelledby="provider-heading" className="section">
        <h2 id="provider-heading">{impresszum.providerHeading}</h2>
        <dl className="facts">
          <div className="fact">
            <dt>{labels.name}</dt>
            <dd data-testid="impresszum-name">{values.name}</dd>
          </div>
          <div className="fact">
            <dt>{labels.address}</dt>
            <dd data-testid="impresszum-address">{values.address}</dd>
          </div>
          <div className="fact">
            <dt>{labels.email}</dt>
            <dd data-testid="impresszum-email">
              <a href={`mailto:${values.email}`}>{values.email}</a>
            </dd>
          </div>
          <div className="fact">
            <dt>{labels.phone}</dt>
            <dd data-testid="impresszum-phone">
              <a href="tel:+36204337195">{values.phone}</a>
            </dd>
          </div>
          <div className="fact">
            <dt>{labels.website}</dt>
            <dd data-testid="impresszum-website">
              <a href={values.website}>{values.website}</a>
            </dd>
          </div>
          <div className="fact">
            <dt>{labels.hosting}</dt>
            <dd data-testid="impresszum-hosting">{values.hosting}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="copyright-heading" className="section prose">
        <h2 id="copyright-heading">{impresszum.copyrightHeading}</h2>
        <p>{impresszum.copyrightFirstParagraph}</p>
        <p>
          {impresszum.copyrightSecondBefore}
          <a href={`mailto:${values.email}`}>{values.email}</a>
          {impresszum.copyrightSecondAfter}
        </p>
      </section>
    </div>
  );
}
