"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BottomNav, Footer, Header } from "../../components";

const destinations = [
  { name: "Porto", country: "Portugalsko", description: "Historické uličky, řeka Douro a výlety k oceánu.", tags: "Poznávání · Moře", image: "photo-porto" },
  { name: "Lisabon", country: "Portugalsko", description: "Slunné vyhlídky, žluté tramvaje a živé čtvrti.", tags: "Město · Kultura", image: "photo-lisbon" },
  { name: "Faro", country: "Portugalsko", description: "Klidné pláže a příroda na jihu Portugalska.", tags: "Moře · Relax", image: "photo-faro" },
  { name: "Dolomity", country: "Itálie", description: "Horské stezky, jezera a výhledy na štíty.", tags: "Hory · Příroda", image: "photo-dolo" },
  { name: "Mallorca", country: "Španělsko", description: "Zátoky, horské vesničky a středomořské slunce.", tags: "Moře · Relax", image: "photo-mallorca" },
];
const countries = ["Portugalsko", "Itálie", "Španělsko"];

export default function DestinationPicker({ initialDestination }: { initialDestination?: string }) {
  const initial = destinations.find((destination) => destination.name === initialDestination) ?? destinations[0];
  const [country, setCountry] = useState(initial.country);
  const [selected, setSelected] = useState(initial.name);
  const [query, setQuery] = useState("");
  const visibleDestinations = useMemo(() => destinations.filter((destination) =>
    destination.country === country && (destination.name + " " + destination.description).toLocaleLowerCase("cs").includes(query.trim().toLocaleLowerCase("cs"))), [country, query]);
  const selectedDestination = destinations.find((destination) => destination.name === selected);

  function changeCountry(value: string) {
    setCountry(value);
    const firstDestination = destinations.find((destination) => destination.country === value);
    if (firstDestination) setSelected(firstDestination.name);
  }

  return <>
    <Header />
    <main className="shell plan destination-picker">
      <div className="progress">
        <span className="current"><b>1</b>Destinace</span><i />
        <span><b>2</b>Vaše dovolená</span><i />
        <span><b>3</b>Hotový plán</span>
      </div>
      <div className="intro">
        <small className="eyebrow">VAŠE CESTA ZAČÍNÁ TADY</small>
        <h1>Kam vás to táhne?</h1>
        <p>Vyberte zemi a město nebo oblast. O zbytek plánování se postaráme společně.</p>
      </div>
      <section className="destination-controls" aria-label="Vyhledání destinace">
        <label htmlFor="country">Země
          <select id="country" value={country} onChange={(event) => changeCountry(event.target.value)}>
            {countries.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label htmlFor="destination-search">Hledat město nebo oblast
          <input id="destination-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Například Porto" />
        </label>
        <div className="destination-country-note"><b>{country}</b><span>Vyberte si místo, které vám sedne.</span></div>
      </section>
      <div className="destination-heading"><h2>Vyberte město nebo oblast</h2><span>{visibleDestinations.length} {visibleDestinations.length === 1 ? "doporučená destinace" : "doporučené destinace"}</span></div>
      {visibleDestinations.length ? <div className="destination-cards">
        {visibleDestinations.map((destination) => <button type="button" className={`destination-card ${selected === destination.name ? "is-selected" : ""}`} aria-pressed={selected === destination.name} onClick={() => setSelected(destination.name)} key={destination.name}>
          <span className={`destination-card__image ${destination.image}`} role="img" aria-label={destination.name} />
          <span className="destination-card__copy"><span className="destination-card__title"><b>{destination.name}</b>{selected === destination.name && <span className="destination-selected-label">Vybráno</span>}</span><span className="destination-card__description">{destination.description}</span><small>{destination.tags}</small></span>
          <span className="destination-card__check" aria-hidden="true">{selected === destination.name ? "✓" : ""}</span>
        </button>)}
      </div> : <p className="destination-empty">V této zemi jsme pro tento výraz nic nenašli. Zkuste jiné hledání.</p>}
      <div className="destination-next">
        <div><span aria-hidden="true">⌖</span><p><b>{selectedDestination?.name}, {selectedDestination?.country}</b><small>Další krok: vaše představa o dovolené</small></p></div>
        <Link className="primary" href={`/plan?destination=${encodeURIComponent(selected)}`}>Pokračovat na formulář <span>→</span></Link>
      </div>
    </main>
    <Footer />
    <BottomNav active="plan" />
  </>;
}
