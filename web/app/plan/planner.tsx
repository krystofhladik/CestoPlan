"use client";
import Link from "next/link";
import { FormEvent, use, useEffect, useState } from "react";
import { BottomNav, Footer, Header } from "../components";

type PlanInputs = {
  destination: string;
  startDate: string;
  people: string;
  days: string;
  budget: string;
  tripType: string;
  mood: string;
};

type GeneratedPlan = {
  title: string;
  summary: string;
  estimatedTotalCostCzk: number;
  budgetNote: string;
  days: Array<{
    dayNumber: number;
    date: string;
    title: string;
    activities: Array<{
      startTime: string;
      endTime: string;
      title: string;
      description: string;
      placeName: string;
      estimatedCostCzk: number;
    }>;
  }>;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 }).format(value);
}

function formatDay(date: string) {
  const parsed = new Date(date + "T12:00:00");
  return Number.isNaN(parsed.getTime())
    ? date
    : new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long" }).format(parsed);
}

export default function Plan({ searchParams }: { searchParams: Promise<{ destination?: string | string[] }> }) {
  const search = use(searchParams);
  const requestedDestination = Array.isArray(search.destination) ? search.destination[0] : search.destination;
  const initialDestination = ["Porto", "Lisabon", "Faro", "Dolomity", "Mallorca"].includes(requestedDestination ?? "")
    ? requestedDestination!
    : "Porto";
  const [people, setPeople] = useState("2"),
    [days, setDays] = useState("3"),
    [date, setDate] = useState("2027-06-18"),
    [budget, setBudget] = useState("18000"),
    [place, setPlace] = useState(initialDestination),
    [kind, setKind] = useState("Město"),
    [mood, setMood] = useState("Poznávání"),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [plan, setPlan] = useState<GeneratedPlan | null>(null),
    [planInputs, setPlanInputs] = useState<PlanInputs | null>(null),
    [saving, setSaving] = useState(false),
    [saved, setSaved] = useState(false),
    [saveError, setSaveError] = useState(""),
    [step, setStep] = useState<2 | 3>(2);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);
  const dateText = date
    ? new Intl.DateTimeFormat("cs-CZ", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date(date + "T12:00:00"))
    : "Termín zatím nevybrán";
  const tripLengthText = days === "2" || days === "3" || days === "4" ? `${days} dny` : `${days} dní`;
  const peopleText = people === "1" ? "1 osoba" : people === "2" ? "2 osoby" : `${people} osob`;

  async function createPlan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStep(2);
    setLoading(true);
    setError("");
    setPlan(null);
    setPlanInputs(null);
    setSaved(false);
    setSaveError("");
    const inputs: PlanInputs = {
      destination: place,
      startDate: date,
      people,
      days,
      budget,
      tripType: kind,
      mood,
    };

    try {
      const response = await fetch("/api/trip-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inputs),
      });
      const result = (await response.json()) as { plan?: GeneratedPlan; error?: string };
      if (!response.ok || !result.plan) {
        throw new Error(result.error ?? "Plán se nepodařilo vytvořit.");
      }
      setPlan(result.plan);
      setPlanInputs(inputs);
      setStep(3);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Plán se nepodařilo vytvořit. Zkontrolujte připojení a zkuste to znovu.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function savePlan() {
    if (!plan || !planInputs || saved) return;
    setSaving(true);
    setSaveError("");

    try {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...planInputs, plan }),
      });
      const result = (await response.json()) as { trip?: { id: number }; error?: string };
      if (!response.ok || !result.trip) {
        throw new Error(result.error ?? "Plán se nepodařilo uložit.");
      }
      setSaved(true);
    } catch (requestError) {
      setSaveError(
        requestError instanceof Error
          ? requestError.message
          : "Plán se nepodařilo uložit. Zkuste to prosím znovu.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <Header />
      <main className="shell plan">
        <div className="progress">
          <span className="done">
            <b>1</b>Destinace
          </span>
          <i />
          <span className={step === 2 ? "current" : "done"}>
            <b>2</b>Vaše dovolená
          </span>
          <i />
          <span className={step === 3 ? "current" : ""}>
            <b>3</b>Hotový plán
          </span>
        </div>
        {step === 2 ? <>
        <div className="intro">
          <small className="eyebrow">PLÁN PODLE VÁS</small>
          <h1>Jak vypadá vaše ideální dovolená?</h1>
          <p>Pár drobností nám pomůže najít ten správný rytmus se zážitky.</p>
        </div>
        <div className="planner">
          <form className="form-card" onSubmit={createPlan} aria-busy={loading}>
            <div className="fields">
              <label>
                Počet osob
                <select value={people} onChange={(e) => setPeople(e.target.value)}>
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
                <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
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
                    required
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
              <button className="primary" type="submit" disabled={loading}>
                {loading ? "Vytvářím plán…" : "Vytvořit můj plán ✧"}
              </button>
            </div>
            {error && <p className="plan-error" role="alert">{error}</p>}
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
              <select id="destination" value={place} onChange={(e) => setPlace(e.target.value)}>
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
              <p>Celkový rozpočet {Number(budget || 0).toLocaleString("cs-CZ")} Kč</p>
              <p>{kind} · {mood}. Ideální na krátký výlet ve dvou.</p>
              <div className="preview-note">
                <b>Plán zůstává ve vašich rukou</b>
                <span>Každý den můžete později upravit podle nálady.</span>
              </div>
            </div>
          </aside>
        </div>
        </> : plan && <>
        <div className="intro plan-result-intro">
          <small className="eyebrow">CESTA JE NAPROGRAMOVANÁ</small>
          <h1>Hotový plán</h1>
          <p>{place}, {place === "Dolomity" ? "Itálie" : place === "Mallorca" ? "Španělsko" : "Portugalsko"} · {tripLengthText} · {peopleText}</p>
        </div>
        <section className="generated-plan" aria-live="polite">
            <div className="generated-plan__header">
              <small className="eyebrow">NÁVRH VAŠÍ CESTY</small>
              <h2>{plan.title}</h2>
              <p>{plan.summary}</p>
              <p><strong>Orientační náklady na program: {formatMoney(plan.estimatedTotalCostCzk)} Kč</strong></p>
              <p className="generated-plan__note">{plan.budgetNote}</p>
            </div>
            <div className="generated-plan__days">
              {plan.days.map((day) => (
                <article className="generated-day" key={day.dayNumber}>
                  <h3>Den {day.dayNumber} · {formatDay(day.date)}</h3>
                  <p className="generated-day__title">{day.title}</p>
                  <ol>
                    {day.activities.map((activity, index) => (
                      <li key={"day-" + day.dayNumber + "-" + index}>
                        <div className="generated-activity__time">{activity.startTime}–{activity.endTime}</div>
                        <div>
                          <h4>{activity.title}</h4>
                          <p>{activity.description}</p>
                          <small>{activity.placeName} · přibližně {formatMoney(activity.estimatedCostCzk)} Kč</small>
                        </div>
                      </li>
                    ))}
                  </ol>
                </article>
              ))}
            </div>
            <div className="generated-plan__actions">
              <button className="secondary" type="button" onClick={() => setStep(2)}>← Upravit zadání</button>
              <button className="primary" type="button" onClick={savePlan} disabled={saving || saved}>
                {saving ? "Ukládám…" : saved ? "Plán uložen ✓" : "Uložit plán"}
              </button>
              {!saved && <span>Ukládání plánu je dostupné po přihlášení.</span>}
              {saveError && <p className="plan-error" role="alert">{saveError}</p>}
            </div>
        </section>
        </>}
      </main>
      <Footer />
      <BottomNav active="plan" />
    </>
  );
}


