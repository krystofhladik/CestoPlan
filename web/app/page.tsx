import Link from "next/link";
import { BottomNav, Footer, Header } from "./components";

const places = [
  ["Porto", "Portugalsko", "Barevné uličky a oceán", "Město a moře", "porto"],
  ["Dolomity", "Itálie", "Horské stezky a čerstvý vzduch", "Hory", "dolo"],
  ["Mallorca", "Španělsko", "Klidné zátoky a slunečné dny", "Moře", "mallorca"],
];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="hero shell">
          <div className="hero-copy">
            <span className="pill desktop-only">
              Méně plánování. Více zážitků.
            </span>
            <small className="eyebrow mobile-only">
              VÁŠ OSOBNÍ AI PRŮVODCE
            </small>
            <h1>
              <span className="desktop-only">
                Vaše dovolená.
                <br />
                Váš vlastní rytmus.
              </span>
              <span className="mobile-only">
                Cesty, které <em>sednou právě vám.</em>
              </span>
            </h1>
            <p className="desktop-only">
              Vyberte si místo, řekněte nám, co vás baví, a nechte si sestavit
              plán na míru. Od prvního nápadu až po sbalený kufr.
            </p>
            <p className="mobile-only">
              Řekněte nám, co máte rádi. My během chvilky připravíme osobní plán
              cesty od rána do večera.
            </p>
            <Link className="primary" href="/plan/destinace">
              Naplánovat dovolenou <span>→</span>
            </Link>
            <small className="hero-note desktop-only">
              ✧ &nbsp; Chytrý plán na míru · Vše na jednom místě
            </small>
          </div>
          <div
            className="hero-image photo-porto"
            role="img"
            aria-label="Porto a řeka Douro"
          >
            <div className="place-label desktop-only">
              ⌖ &nbsp; <b>Porto, Portugalsko</b>
              <small>Váš příští malý útěk</small>
            </div>
            <div className="mobile-caption mobile-only">
              <small>Tip na jaro</small>
              <b>Porto, Portugalsko</b>
              <span>Vůně oceánu, azulejos a západy nad Dourem.</span>
            </div>
          </div>
        </section>
        <section id="destinace" className="destinations shell">
          <div className="section-title">
            <div>
              <small className="eyebrow mobile-only">JEDNODUŠE A OSOBNĚ</small>
              <h2 className="desktop-only">Kam vyrazíte příště?</h2>
              <h2 className="mobile-only">
                Od nápadu k cestě ve třech krocích.
              </h2>
              <p className="desktop-only">
                Oblíbená místa pro vaši další dovolenou.
              </p>
            </div>
            <Link className="explore desktop-only" href="/plan/destinace">
              Prozkoumat destinace →
            </Link>
          </div>
          <div className="cards">
            {places.map(([name, country, note, tag, img]) => (
              <Link className="card" href={'/plan/destinace?destination=' + encodeURIComponent(name)} key={name}>
                <div
                  role="img"
                  aria-label={name}
                  className={"card-photo photo-" + img}
                />
                <div className="card-copy">
                  <div>
                    <h3>{name}</h3>
                    <span className="tag">{tag}</span>
                  </div>
                  <p>
                    {country} · {note}
                  </p>
                </div>
              </Link>
            ))}
          </div>
          <div className="steps mobile-only">
            <article>
              <b>01</b>
              <div>
                <h3>Vyberte místo</h3>
                <p>Kam vás to táhne? Stačí město nebo nálada.</p>
              </div>
            </article>
            <article>
              <b>02</b>
              <div>
                <h3>Řekněte nám o sobě</h3>
                <p>Tempo, rozpočet i zájmy přizpůsobíme vám.</p>
              </div>
            </article>
            <article>
              <b>03</b>
              <div>
                <h3>Vyrazte</h3>
                <p>Dostanete chytrý plán, který můžete kdykoli změnit.</p>
              </div>
            </article>
          </div>
        </section>
      </main>
      <Footer />
      <BottomNav active="home" />
    </>
  );
}
