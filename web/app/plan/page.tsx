"use client";
import Link from "next/link";
import { useState } from "react";
import { BottomNav, Footer, Header } from "../components";

export default function Plan() {
  const [people, setPeople] = useState("2"),
    [days, setDays] = useState("3"),
    [date, setDate] = useState("2027-06-18"),
    [budget, setBudget] = useState("18000"),
    [place, setPlace] = useState("Porto"),
    [kind, setKind] = useState("Město"),
    [mood, setMood] = useState("Poznávání"),
    [sent, setSent] = useState(false);
  const dateText = date
    ? new Intl.DateTimeFormat("cs-CZ", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(date + "T12:00:00"))
    : "Termín zatím nevybrán";
  return (
    <>
      <Header />
      <main className="shell plan">
        <div className="progress">
          <span className="done">
            <b>1</b>Destinace
          </span>
          <i />
          <span className="current">
            <b>2</b>Vaše dovolená
          </span>
          <i />
          <span>
            <b>3</b>Hotový plán
          </span>
        </div>
        <div className="intro">
          <small className="eyebrow">PLÁN PODLE VÁS</small>
          <h1>Jak vypadá vaše ideální dovolená?</h1>
          <p>Pár drobností nám pomůže najít ten správný rytmus se zážitky.</p>
        </div>
        <div className="planner">
          <form
            className="form-card"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <div className="fields">
              <label>
                Počet osob
                <select
                  value={people}
                  onChange={(e) => setPeople(e.target.value)}
                >
                  <option value="1">1 osoba</option>
                  <option value="2">2 osoby</option>
                  <option value="3">3 osoby</option>
                  <option value="4">4 osoby</option>
                  <option value="5">5 a více osob</option>
                </select>
              </label>
              <label>
                Délka dovolené
                <select value={days} onChange={(e) => setDays(e.target.value)}>
                  <option value="2">2 dny</option>
                  <option value="3">3 dny</option>
                  <option value="4">4 dny</option>
                  <option value="5">5 dní</option>
                  <option value="7">Týden</option>
                  <option value="14">Dva týdny</option>
                </select>
              </label>
              <label>
                Termín
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </label>
              <label>
                Celkový rozpočet
                <div className="money">
                  <input
                    type="number"
                    min="0"
                    step="500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                  />
                  <span>Kč</span>
                </div>
              </label>
            </div>
            <fieldset>
              <legend>Jaký typ dovolené hledáte?</legend>
              <div className="options">
                {["Moře", "Hory", "Město"].map((x) => (
                  <button
                    type="button"
                    className={kind === x ? "chosen" : ""}
                    aria-pressed={kind === x}
                    onClick={() => setKind(x)}
                    key={x}
                  >
                    {x}
                    {kind === x && <b>✓</b>}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Co si chcete z dovolené odvézt?</legend>
              <div className="options">
                {["Relax", "Dobrodružství", "Poznávání"].map((x) => (
                  <button
                    type="button"
                    className={mood === x ? "chosen" : ""}
                    aria-pressed={mood === x}
                    onClick={() => setMood(x)}
                    key={x}
                  >
                    {x}
                    {mood === x && <b>✓</b>}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="form-actions">
              <Link className="secondary" href="/">
                ← <span>Zpět na úvod</span>
              </Link>
              <button className="primary" type="submit">
                Vytvořit můj plán ✧
              </button>
            </div>
            {sent && (
              <p className="notice" role="status">
                Formulář je připravený. Vytváření a ukládání plánu doplníme v
                další části.
              </p>
            )}
          </form>
          <aside className="preview">
            <div
              className="preview-image photo-porto"
              role="img"
              aria-label="Historické Porto"
            />
            <div className="preview-copy">
              <small>Vaše vybraná destinace</small>
              <label className="sr-only" htmlFor="destination">
                Destinace
              </label>
              <select
                id="destination"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
              >
                <option>Porto</option>
                <option>Lisabon</option>
                <option>Faro</option>
                <option>Dolomity</option>
                <option>Mallorca</option>
              </select>
              <p>
                {place === "Dolomity"
                  ? "Itálie"
                  : place === "Mallorca"
                    ? "Španělsko"
                    : "Portugalsko"}{" "}
                · {dateText}
              </p>
              <b>
                {people} {people === "1" ? "osoba" : "osoby"} · {days} dny
              </b>
              <p>
                Celkový rozpočet {Number(budget || 0).toLocaleString("cs-CZ")}{" "}
                Kč
              </p>
              <p>
                {kind} · {mood}. Ideální na krátký výlet ve dvou.
              </p>
              <div className="preview-note">
                <b>Plán zůstává ve vašich rukou</b>
                <span>Každý den můžete později upravit podle nálady.</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
      <BottomNav active="plan" />
    </>
  );
}
