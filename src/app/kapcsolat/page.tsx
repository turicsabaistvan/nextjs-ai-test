import type { Metadata } from "next";

import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Kapcsolat",
  description:
    "Lépj kapcsolatba Túri Csabával e-mailben, telefonon vagy az űrlapon keresztül.",
};

const CONTACT_DETAILS = [
  {
    label: "E-mail",
    value: "contact@turicsaba.hu",
    href: "mailto:contact@turicsaba.hu",
    testId: "contact-email",
  },
  {
    label: "Telefon",
    value: "+36 20 433 71 95",
    href: "tel:+36204337195",
    testId: "contact-phone",
  },
  {
    label: "Helyszín",
    value: "Szeged, Magyarország",
    testId: "contact-location",
  },
  {
    label: "Online CV",
    value: "cv.turicsaba.hu",
    href: "https://cv.turicsaba.hu",
    testId: "contact-cv",
  },
] as const;

export default function ContactPage() {
  return (
    <main className="shell">
      <header className="page-header">
        <p className="eyebrow">Kapcsolatfelvétel</p>
        <h1 data-testid="contact-heading">Kapcsolat</h1>
        <p className="lede">
          Kérdésed van, vagy együttműködést szeretnél? Írj az űrlapon, e-mailben
          vagy hívj telefonon — igyekszem egy munkanapon belül válaszolni.
        </p>
      </header>

      <div className="contact-layout">
        <section aria-labelledby="details-heading" className="section">
          <h2 id="details-heading">Elérhetőségek</h2>
          <dl className="contact-details">
            {CONTACT_DETAILS.map((detail) => (
              <div className="contact-detail" key={detail.label}>
                <dt>{detail.label}</dt>
                <dd data-testid={detail.testId}>
                  {"href" in detail ? (
                    <a href={detail.href}>{detail.value}</a>
                  ) : (
                    detail.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="form-heading" className="section">
          <h2 id="form-heading">Írj üzenetet</h2>
          <ContactForm />
        </section>
      </div>
    </main>
  );
}
