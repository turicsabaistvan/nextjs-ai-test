import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Impresszum",
  description:
    "A turicsaba.hu weboldal szolgáltatójának és üzemeltetőjének adatai, valamint a tárhelyszolgáltató információk.",
};

export default function ImpresszumPage() {
  return (
    <div className="shell">
      <header className="page-header">
        <p className="eyebrow">Jogi információk</p>
        <h1 data-testid="impresszum-heading">Impresszum</h1>
        <p className="lede">
          A turicsaba.hu weboldal szolgáltatójának és üzemeltetőjének hivatalos
          adatai.
        </p>
      </header>

      <section aria-labelledby="provider-heading" className="section">
        <h2 id="provider-heading">Szolgáltató adatai</h2>
        <dl className="facts">
          <div className="fact">
            <dt>Név</dt>
            <dd data-testid="impresszum-name">Túri Csaba egyéni vállalkozó</dd>
          </div>
          <div className="fact">
            <dt>Székhely</dt>
            <dd data-testid="impresszum-address">
              6720 Szeged, Magyarország
            </dd>
          </div>
          <div className="fact">
            <dt>E-mail</dt>
            <dd data-testid="impresszum-email">
              <a href="mailto:contact@turicsaba.hu">contact@turicsaba.hu</a>
            </dd>
          </div>
          <div className="fact">
            <dt>Telefonszám</dt>
            <dd data-testid="impresszum-phone">
              <a href="tel:+36204337195">+36 20 433 71 95</a>
            </dd>
          </div>
          <div className="fact">
            <dt>Weboldal</dt>
            <dd data-testid="impresszum-website">
              <a href="https://turicsaba.hu">https://turicsaba.hu</a>
            </dd>
          </div>
          <div className="fact">
            <dt>Tárhelyszolgáltató</dt>
            <dd data-testid="impresszum-hosting">
              Hetzner Online GmbH / Cloudflare, Inc.
            </dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="copyright-heading" className="section prose">
        <h2 id="copyright-heading">Szerzői jogok</h2>
        <p>
          A weboldalon megjelenő tartalmak — szövegek, képek és egyéb anyagok —
          szerzői jogi védelem alatt állnak. Azok másolása, terjesztése vagy
          felhasználása a szerző előzetes írásbeli hozzájárulása nélkül nem
          megengedett.
        </p>
        <p>
          A weboldal működésével kapcsolatos kérdésekkel a{" "}
          <a href="mailto:contact@turicsaba.hu">contact@turicsaba.hu</a> címen
          lehet kapcsolatba lépni.
        </p>
      </section>
    </div>
  );
}
