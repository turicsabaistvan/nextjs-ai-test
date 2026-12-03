"use client";

import Link from "next/link";

import { useDictionary } from "@/context/LanguageContext";

const EXPERTISE_TEST_IDS = [
  "expertise-test-automation",
  "expertise-devops",
  "expertise-ai",
] as const;

export interface HomeContentProps {
  databaseState: "connected" | "unavailable";
  itemCount: number | null;
}

export default function HomeContent({
  databaseState,
  itemCount,
}: HomeContentProps) {
  const dictionary = useDictionary();
  const home = dictionary.home;
  const databaseLabel =
    databaseState === "connected" && itemCount !== null
      ? `${itemCount} ${home.health.records}`
      : home.health.unavailable;

  return (
    <div className="shell">
      <section className="hero" aria-labelledby="hero-heading">
        <p className="eyebrow" data-testid="hero-eyebrow">
          {home.eyebrow}
        </p>
        <h1 data-testid="app-heading" id="hero-heading">
          {home.heading}
        </h1>
        <p className="hero-role">{home.role}</p>
        <p className="lede">{home.lede}</p>
        <div className="hero-actions">
          <Link
            className="button button-primary"
            data-testid="cta-about"
            href="/rolam"
          >
            {home.actions.about}
          </Link>
          <Link
            className="button button-secondary"
            data-testid="cta-contact"
            href="/kapcsolat"
          >
            {home.actions.contact}
          </Link>
        </div>
        <p className="health-badge">
          <span aria-hidden="true" className="status-dot" />
          <Link data-testid="health-link" href="/api/health">
            {home.health.label} {databaseLabel}
          </Link>
        </p>
      </section>

      <section aria-labelledby="expertise-heading" className="section">
        <h2 id="expertise-heading">{home.expertise.heading}</h2>
        <ul className="card-grid">
          {home.expertise.items.map((item, index) => (
            <li
              className="card"
              data-testid={EXPERTISE_TEST_IDS[index]}
              key={item.title}
            >
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul
                className="tag-list"
                aria-label={`${item.title} ${home.expertise.toolsLabel}`}
              >
                {item.tags.map((tag) => (
                  <li className="tag" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="cta-heading" className="cta-panel">
        <div>
          <h2 id="cta-heading">{home.cta.heading}</h2>
          <p>{home.cta.text}</p>
        </div>
        <Link
          className="button button-primary"
          data-testid="cta-contact-panel"
          href="/kapcsolat"
        >
          {home.cta.button}
        </Link>
      </section>
    </div>
  );
}
