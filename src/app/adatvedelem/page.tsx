import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Adatkezelési tájékoztató",
  description:
    "Tájékoztató a turicsaba.hu weboldal kapcsolatfelvételi űrlapján keresztül megadott személyes adatok kezeléséről.",
};

export default function PrivacyPage() {
  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow">Jogi információk</p>
        <h1 data-testid="privacy-heading">Adatkezelési tájékoztató</h1>
        <p className="lede">
          Ez a tájékoztató összefoglalja, hogyan kezelem a kapcsolatfelvételi
          űrlapon keresztül megadott személyes adatokat.
        </p>
      </header>

      <div className="prose">
        <section aria-labelledby="controller-heading" className="section">
          <h2 id="controller-heading">Adatkezelő</h2>
          <p>
            Az adatok kezelője Túri Csaba egyéni vállalkozó (6720 Szeged,
            Magyarország). Adatkezelési kérdésekkel a{" "}
            <a href="mailto:contact@turicsaba.hu">contact@turicsaba.hu</a> címen
            lehet hozzám fordulni.
          </p>
        </section>

        <section aria-labelledby="data-heading" className="section">
          <h2 id="data-heading">Kezelt adatok és az adatkezelés célja</h2>
          <p>
            A kapcsolatfelvételi űrlap használatakor a név, az e-mail cím és az
            üzenet szövege kerül megadásra. Ezeket az adatokat kizárólag a
            megkeresés megválaszolása és a kapcsolatfelvétel lebonyolítása
            céljából kezelem. Az adatszolgáltatás önkéntes, azonban az űrlap
            használatához szükséges.
          </p>
        </section>

        <section aria-labelledby="retention-heading" className="section">
          <h2 id="retention-heading">Megőrzési idő</h2>
          <p>
            A megadott adatokat a kapcsolatfelvétel céljának megszűnéséig, de
            legfeljebb a megkeresés beérkezésétől számított 1 évig őrzöm meg.
            Ezt követően az adatokat törlöm.
          </p>
        </section>

        <section aria-labelledby="rights-heading" className="section">
          <h2 id="rights-heading">Érintetti jogok</h2>
          <p>
            Ön jogosult tájékoztatást kérni a kezelt adatairól, kérheti azok
            helyesbítését vagy törlését, az adatkezelés korlátozását, valamint
            élhet tiltakozási jogával. Kérését a{" "}
            <a href="mailto:contact@turicsaba.hu">contact@turicsaba.hu</a> címen
            jelezheti. Panasz esetén a Nemzeti Adatvédelmi és
            Információszabadság Hatósághoz (NAIH) fordulhat.
          </p>
        </section>

        <section aria-labelledby="contact-heading" className="section">
          <h2 id="contact-heading">Kapcsolat</h2>
          <p>
            Adatkezeléssel kapcsolatos kérdéseivel forduljon hozzám bizalommal a{" "}
            <a href="mailto:contact@turicsaba.hu">contact@turicsaba.hu</a>{" "}
            e-mail címen.
          </p>
        </section>
      </div>
    </div>
  );
}
