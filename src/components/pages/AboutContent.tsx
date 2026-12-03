"use client";

import Link from "next/link";

import { useDictionary } from "@/context/LanguageContext";

export default function AboutContent() {
  const about = useDictionary().about;

  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow">{about.eyebrow}</p>
        <h1 data-testid="about-heading">{about.heading}</h1>
        <p className="lede">{about.lede}</p>
      </header>

      <section aria-labelledby="background-heading" className="section prose">
        <h2 id="background-heading">{about.background.heading}</h2>
        {about.background.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <section aria-labelledby="expertise-heading" className="section">
        <h2 id="expertise-heading">{about.technologies.heading}</h2>
        <ul className="card-grid">
          {about.technologies.groups.map((group) => (
            <li className="card" key={group.title}>
              <h3>{group.title}</h3>
              <ul className="tag-list">
                {group.items.map((item) => (
                  <li className="tag" key={item}>
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="facts-heading" className="section">
        <h2 id="facts-heading">{about.facts.heading}</h2>
        <dl className="facts">
          {about.facts.items.map((fact) => (
            <div className="fact" key={fact.label}>
              <dt>{fact.label}</dt>
              <dd>{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="about-cta-heading" className="cta-panel">
        <div>
          <h2 id="about-cta-heading">{about.cta.heading}</h2>
          <p>{about.cta.text}</p>
        </div>
        <Link
          className="button button-primary"
          data-testid="about-contact-link"
          href="/kapcsolat"
        >
          {about.cta.button}
        </Link>
      </section>
    </div>
  );
}
