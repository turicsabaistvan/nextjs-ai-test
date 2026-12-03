"use client";

import Link from "next/link";

import ContactForm from "@/components/ContactForm";
import FaqAccordion from "@/components/FaqAccordion";
import { useDictionary } from "@/context/LanguageContext";
import { reveal } from "@/lib/motion";

const EXPERTISE_TEST_IDS = [
  "expertise-test-automation",
  "expertise-devops",
  "expertise-ai",
  "expertise-audit",
] as const;

const SERVICE_ICONS = ["⌘", "☁", "✦", "◎"] as const;

const WORK_GLYPHS = ["↗", "▦", "✳"] as const;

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
  const contact = dictionary.contact;
  const databaseLabel =
    databaseState === "connected" && itemCount !== null
      ? `${itemCount} ${home.health.records}`
      : home.health.unavailable;

  const contactDetails = [
    {
      label: contact.details.email,
      value: "contact@turicsaba.hu",
      href: "mailto:contact@turicsaba.hu",
      testId: "home-contact-email",
    },
    {
      label: contact.details.phone,
      value: "+36 20 433 71 95",
      href: "tel:+36204337195",
      testId: "home-contact-phone",
    },
    {
      label: contact.details.location,
      value: contact.locationValue,
      testId: "home-contact-location",
    },
    {
      label: contact.details.cv,
      value: "cv.turicsaba.hu",
      href: "https://cv.turicsaba.hu",
      testId: "home-contact-cv",
    },
  ];

  return (
    <div className="shell home-shell">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-meta">
          <p
            className="eyebrow"
            data-testid="hero-eyebrow"
            {...reveal("hero", 40)}
          >
            {home.eyebrow}
          </p>
          <p className="availability" {...reveal("hero", 100)}>
            <span aria-hidden="true" className="status-dot" />
            {home.availability}
          </p>
        </div>

        <h1 data-testid="app-heading" id="hero-heading" {...reveal("hero", 160)}>
          {home.heading}
        </h1>

        <p className="hero-display">
          <span {...reveal("hero", 240)}>{home.hero.lineBefore}</span>
          <span className="inline-badge" {...reveal("hero", 320)}>
            <span aria-hidden="true" className="inline-badge-icon">
              ✦
            </span>
            {home.hero.badgeOne}
          </span>
          <span className="hero-display-accent" {...reveal("hero", 400)}>
            {home.hero.lineAfter}
          </span>
          <span
            className="inline-badge inline-badge-dark"
            {...reveal("hero", 480)}
          >
            <span aria-hidden="true" className="inline-badge-icon">
              ◆
            </span>
            {home.hero.badgeTwo}
          </span>
        </p>

        <div className="hero-bottom">
          <div className="hero-copy">
            <p className="hero-role" {...reveal("hero", 540)}>
              {home.role}
            </p>
            <p className="lede" {...reveal("hero", 600)}>
              {home.lede}
            </p>
            <div className="hero-actions" {...reveal("hero", 680)}>
              <Link
                className="button button-primary"
                data-testid="cta-contact"
                href="#contact"
              >
                {home.actions.contact}
                <span aria-hidden="true" className="button-icon">
                  ↓
                </span>
              </Link>
              <Link
                className="button button-secondary"
                data-testid="cta-about"
                href="/rolam"
              >
                {home.actions.about}
              </Link>
            </div>
            <p className="health-badge" {...reveal("hero", 740)}>
              <span aria-hidden="true" className="status-dot" />
              <Link data-testid="health-link" href="/api/health">
                {home.health.label} {databaseLabel}
              </Link>
            </p>
          </div>

          <aside
            aria-label={home.hero.cardLabel}
            className="hero-card"
            {...reveal("hero-pop", 420)}
          >
            <p className="hero-card-label">{home.hero.cardLabel}</p>
            <ul className="hero-card-list">
              {home.hero.cardItems.map((item) => (
                <li key={item}>
                  <span aria-hidden="true" className="hero-card-check">
                    ✓
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <blockquote className="hero-quote">
              {home.hero.quote}
            </blockquote>
          </aside>
        </div>
      </section>

      <section
        aria-label={home.metrics.label}
        className="metrics"
        data-testid="home-metrics"
      >
        <ul className="metrics-list">
          {home.metrics.items.map((metric, index) => (
            <li
              className="metric"
              key={metric.label}
              {...reveal("up", index * 80)}
            >
              <span className="metric-value">{metric.value}</span>
              <span className="metric-label">{metric.label}</span>
              <span className="metric-footnote">{metric.footnote}</span>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="logos-heading"
        className="logo-strip"
        data-testid="home-logos"
        {...reveal("fade")}
      >
        <h2 className="logo-label" id="logos-heading">
          {home.logos.label}
        </h2>
        <ul className="logo-list">
          {home.logos.items.map((logo) => (
            <li className="logo-item" key={logo}>
              {logo}
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="expertise-heading"
        className="section services-section"
        data-testid="home-services"
      >
        <div className="section-head" {...reveal("clip")}>
          <div>
            <p className="section-eyebrow">{home.expertise.eyebrow}</p>
            <h2 id="expertise-heading">{home.expertise.heading}</h2>
          </div>
          <p className="section-lede">{home.expertise.lede}</p>
        </div>

        <ul className="card-grid services-grid">
          {home.expertise.items.map((item, index) => (
            <li
              className="card service-card"
              data-testid={EXPERTISE_TEST_IDS[index]}
              key={item.title}
              {...reveal("scale", index * 90)}
            >
              <div className="service-top">
                <span aria-hidden="true" className="service-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="service-icon">
                  {SERVICE_ICONS[index]}
                </span>
              </div>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul
                aria-label={`${item.title} ${home.expertise.toolsLabel}`}
                className="tag-list"
              >
                {item.tags.map((tag) => (
                  <li className="tag" key={tag}>
                    {tag}
                  </li>
                ))}
              </ul>
              <Link className="service-link" href="#contact">
                {home.expertise.ctaLabel}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section
        aria-labelledby="process-heading"
        className="section process-section"
        data-testid="home-process"
      >
        <div className="section-head" {...reveal("clip")}>
          <div>
            <p className="section-eyebrow">{home.process.eyebrow}</p>
            <h2 id="process-heading">{home.process.heading}</h2>
          </div>
          <p className="section-lede">{home.process.lede}</p>
        </div>

        <ol className="process-grid">
          {home.process.steps.map((step, index) => (
            <li
              className="process-step"
              key={step.number}
              {...reveal("up", index * 90)}
            >
              <span className="process-number">{step.number}</span>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-desc">{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section
        aria-labelledby="work-heading"
        className="section work-section"
        data-testid="home-work"
      >
        <div className="section-head" {...reveal("clip")}>
          <div>
            <p className="section-eyebrow">{home.work.eyebrow}</p>
            <h2 id="work-heading">{home.work.heading}</h2>
          </div>
          <p className="section-lede">{home.work.lede}</p>
        </div>

        <ul className="work-grid">
          {home.work.items.map((item, index) => (
            <li
              className="work-card"
              key={item.title}
              {...reveal("scale", index * 100)}
            >
              <div aria-hidden="true" className="work-preview">
                <span className="work-preview-mark">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="work-preview-glyph">
                  {WORK_GLYPHS[index]}
                </span>
              </div>
              <p className="work-category">{item.category}</p>
              <h3 className="work-title">{item.title}</h3>
              <p className="work-desc">{item.description}</p>
              <p className="work-metric">{item.metric}</p>
            </li>
          ))}
        </ul>

        <figure
          className="testimonial"
          data-testid="home-testimonial"
          {...reveal("up")}
        >
          <blockquote className="testimonial-quote">
            “{home.work.testimonial.quote}”
          </blockquote>
          <figcaption className="testimonial-meta">
            <span aria-hidden="true" className="testimonial-avatar">
              TC
            </span>
            <span className="testimonial-person">
              <strong className="testimonial-author">
                {home.work.testimonial.author}
              </strong>
              <span className="testimonial-role">
                {home.work.testimonial.role}
              </span>
            </span>
          </figcaption>
        </figure>
      </section>

      <section
        aria-labelledby="faq-heading"
        className="section faq-section"
        data-testid="home-faq"
      >
        <div className="section-head" {...reveal("clip")}>
          <div>
            <p className="section-eyebrow">{home.faq.eyebrow}</p>
            <h2 id="faq-heading">{home.faq.heading}</h2>
          </div>
          <p className="section-lede">{home.faq.lede}</p>
        </div>
        <FaqAccordion />
      </section>

      <section
        aria-labelledby="cta-heading"
        className="cta-panel"
        {...reveal("up")}
      >
        <div>
          <h2 id="cta-heading">{home.cta.heading}</h2>
          <p>{home.cta.text}</p>
        </div>
        <Link
          className="button button-primary"
          data-testid="cta-contact-panel"
          href="#contact"
        >
          {home.cta.button}
          <span aria-hidden="true" className="button-icon">
            ↓
          </span>
        </Link>
      </section>

      <section
        aria-labelledby="home-contact-heading"
        className="section contact-section"
        data-testid="home-contact"
        id="contact"
      >
        <div className="section-head" {...reveal("clip")}>
          <div>
            <p className="section-eyebrow">{home.contact.eyebrow}</p>
            <h2 id="home-contact-heading">{home.contact.heading}</h2>
          </div>
          <p className="section-lede">{home.contact.lede}</p>
        </div>

        <div className="contact-layout">
          <section aria-labelledby="home-details-heading">
            <h3 className="contact-column-heading" id="home-details-heading">
              {home.contact.detailsHeading}
            </h3>
            <dl className="contact-details">
              {contactDetails.map((detail, index) => (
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

          <section aria-labelledby="home-form-heading" {...reveal("scale", 120)}>
            <h3 className="contact-column-heading" id="home-form-heading">
              {home.contact.formHeading}
            </h3>
            <ContactForm />
          </section>
        </div>
      </section>
    </div>
  );
}
