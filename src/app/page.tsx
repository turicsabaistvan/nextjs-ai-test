import Link from "next/link";

import { countItems, getDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

interface DatabaseStatus {
  state: "connected" | "unavailable";
  itemCount: number | null;
}

function readDatabaseStatus(): DatabaseStatus {
  try {
    return {
      state: "connected",
      itemCount: countItems(getDatabase()),
    };
  } catch {
    return {
      state: "unavailable",
      itemCount: null,
    };
  }
}

const EXPERTISE = [
  {
    title: "Test Automation",
    testId: "expertise-test-automation",
    description:
      "Stabil, karbantartható tesztcsomagok Robot Framework, Playwright és Katalon Studio eszközökkel, CI folyamatba építve.",
    tags: ["Robot Framework", "Playwright", "Katalon Studio"],
  },
  {
    title: "DevOps & Cloud",
    testId: "expertise-devops",
    description:
      "Automatizált build és release folyamatok Jenkins és GitHub Actions alatt, konténerizált és virtualizált környezetekben.",
    tags: ["Jenkins", "GitHub Actions", "Docker", "KVM/QEMU"],
  },
  {
    title: "AI Workflows",
    testId: "expertise-ai",
    description:
      "AI-alapú munkafolyamatok teszteléshez, dokumentációhoz és ismétlődő fejlesztői feladatokhoz — emberi kontrollal.",
    tags: ["AI automatizálás", "Prompt tervezés", "Next.js"],
  },
] as const;

export default function HomePage() {
  const database = readDatabaseStatus();
  const databaseLabel =
    database.state === "connected"
      ? `${database.itemCount} rekord`
      : "nem elérhető";

  return (
    <main className="shell">
      <section className="hero" aria-labelledby="hero-heading">
        <p className="eyebrow">Üdvözlöm, a nevem</p>
        <h1 data-testid="app-heading" id="hero-heading">
          Túri Csaba
        </h1>
        <p className="hero-role">
          QA Test Automation Engineer · DevOps &amp; AI Automation Specialist ·
          Szeged
        </p>
        <p className="lede">
          8+ év tapasztalattal építek megbízható teszt- és kiadási folyamatokat.
          Segítek csapatoknak gyorsabban, magabiztosabban szállítani — a
          tesztelés automatizálásától a felhős CI/CD megoldásokig.
        </p>
        <div className="hero-actions">
          <Link
            className="button button-primary"
            data-testid="cta-about"
            href="/rolam"
          >
            Ismerj meg
          </Link>
          <Link
            className="button button-secondary"
            data-testid="cta-contact"
            href="/kapcsolat"
          >
            Kapcsolatfelvétel
          </Link>
        </div>
        <p className="health-badge">
          <span aria-hidden="true" className="status-dot" />
          <Link data-testid="health-link" href="/api/health">
            API állapot: {databaseLabel}
          </Link>
        </p>
      </section>

      <section aria-labelledby="expertise-heading" className="section">
        <h2 id="expertise-heading">Szakterületek</h2>
        <ul className="card-grid">
          {EXPERTISE.map((item) => (
            <li className="card" data-testid={item.testId} key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <ul className="tag-list" aria-label={`${item.title} eszközök`}>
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
          <h2 id="cta-heading">Dolgozzunk együtt</h2>
          <p>
            Van egy tesztelési, automatizálási vagy DevOps kihívásod? Keress
            bizalommal.
          </p>
        </div>
        <Link
          className="button button-primary"
          data-testid="cta-contact-panel"
          href="/kapcsolat"
        >
          Írj nekem
        </Link>
      </section>
    </main>
  );
}
