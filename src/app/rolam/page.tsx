import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Rólam",
  description:
    "Túri Csaba független, B2B számlaképes IT vállalkozó Szegeden, 8+ év QA és szoftvertesztelési tapasztalattal.",
};

const TECHNOLOGIES = [
  {
    title: "Teszt automatizálás",
    items: ["Robot Framework", "Playwright", "Katalon Studio"],
  },
  {
    title: "CI/CD és infrastruktúra",
    items: ["Jenkins", "GitHub Actions", "Docker", "KVM/QEMU", "Linux"],
  },
  {
    title: "Fejlesztés",
    items: ["PHP/MySQL", "Next.js", "TypeScript"],
  },
  {
    title: "Automatizálás",
    items: ["AI munkafolyamatok", "Prompt tervezés", "Folyamatoptimalizálás"],
  },
] as const;

export default function AboutPage() {
  return (
    <main className="shell">
      <header className="page-header">
        <p className="eyebrow">Bemutatkozás</p>
        <h1 data-testid="about-heading">Rólam</h1>
        <p className="lede">
          Független, B2B számlaképes IT vállalkozó vagyok Szegedről, több mint
          8 év QA és szoftvertesztelési tapasztalattal.
        </p>
      </header>

      <section aria-labelledby="background-heading" className="section prose">
        <h2 id="background-heading">Szakmai háttér</h2>
        <p>
          Pályafutásom során kézi és automatizált teszteléssel, tesztstratégia
          kialakításával és minőségbiztosítási folyamatok fejlesztésével
          foglalkoztam. Célom, hogy a csapatok minél korábban találják meg a
          hibákat, és a kiadások kiszámíthatóan, magabiztosan történjenek.
        </p>
        <p>
          Vállalkozóként rugalmasan dolgozom együtt ügyfelekkel: vállalom
          projektalapú és tartós együttműködéseket egyaránt, számlaképes B2B
          formában. A munkát Szegedről, illetve távoli kapcsolattartással végzem.
        </p>
        <p>
          A tesztelés mellett rendszeresen foglalkozom CI/CD folyamatok
          automatizálásával, konténerizált és virtualizált környezetek
          üzemeltetésével, valamint AI-alapú munkafolyamatok gyakorlati
          bevezetésével.
        </p>
      </section>

      <section aria-labelledby="expertise-heading" className="section">
        <h2 id="expertise-heading">Tapasztalat és eszköztár</h2>
        <ul className="card-grid">
          {TECHNOLOGIES.map((group) => (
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
        <h2 id="facts-heading">Röviden</h2>
        <dl className="facts">
          <div className="fact">
            <dt>Tapasztalat</dt>
            <dd>8+ év QA és szoftvertesztelés</dd>
          </div>
          <div className="fact">
            <dt>Vállalkozási forma</dt>
            <dd>Független, B2B számlaképes IT vállalkozó</dd>
          </div>
          <div className="fact">
            <dt>Helyszín</dt>
            <dd>Szeged, Magyarország</dd>
          </div>
          <div className="fact">
            <dt>Fókusz</dt>
            <dd>Test automation, DevOps &amp; cloud, AI workflows</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="about-cta-heading" className="cta-panel">
        <div>
          <h2 id="about-cta-heading">Beszéljünk a projektjeidről</h2>
          <p>
            Szívesen segítek a tesztelés, az automatizálás vagy a CI/CD
            fejlesztésében.
          </p>
        </div>
        <Link
          className="button button-primary"
          data-testid="about-contact-link"
          href="/kapcsolat"
        >
          Kapcsolat
        </Link>
      </section>
    </main>
  );
}
