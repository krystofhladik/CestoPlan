"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BottomNav, Footer, Header } from "../components";

type Activity = {
  title: string;
  description: string | null;
  placeName: string | null;
  startTime: string | null;
  endTime: string | null;
  estimatedCost: number | null;
};
type Trip = {
  id: number;
  name: string;
  destination: string;
  country: string | null;
  startDate: string;
  endDate: string;
  travelersCount: number;
  budget: number | null;
  currencyCode: string;
  wishes: string | null;
  notes: string | null;
  days: Array<{
    dayNumber: number;
    dayDate: string;
    title: string | null;
    activities: Activity[];
  }>;
};

function formatDate(value: string) {
  const date = new Date(value + "T12:00:00");
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

function formatMoney(value: number, currency = "CZK") {
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export default function MyTripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [needsLogin, setNeedsLogin] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadTrips() {
      try {
        const response = await fetch("/api/trips", { cache: "no-store" });
        const result = (await response.json()) as { trips?: Trip[]; error?: string };
        if (!active) return;
        if (response.status === 401) {
          setNeedsLogin(true);
        } else if (!response.ok || !result.trips) {
          setError(result.error ?? "Cesty se nepodařilo načíst.");
        } else {
          setTrips(result.trips);
        }
      } catch {
        if (active) setError("Cesty se nepodařilo načíst. Zkontrolujte připojení.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadTrips();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Header />
      <main className="shell my-trips">
        <div className="my-trips__intro">
          <small className="eyebrow">VAŠE CESTY</small>
          <h1>Moje cesty</h1>
          <p>Uložené plány najdete přehledně na jednom místě.</p>
        </div>

        {loading && <p className="my-trips__status" role="status">Načítám vaše cesty…</p>}

        {needsLogin && (
          <section className="my-trips__empty">
            <h2>Přihlaste se ke svému účtu</h2>
            <p>Po přihlášení uvidíte uložené plány přiřazené k vašemu účtu.</p>
            <Link className="primary" href="/prihlaseni">Přihlásit se</Link>
          </section>
        )}

        {error && <p className="plan-error" role="alert">{error}</p>}

        {!loading && !needsLogin && !error && trips.length === 0 && (
          <section className="my-trips__empty">
            <h2>Zatím tu nemáte žádné uložené cesty</h2>
            <p>Vytvořte plán a po vygenerování ho můžete uložit do svého účtu.</p>
            <Link className="primary" href="/plan/destinace">Naplánovat cestu</Link>
          </section>
        )}

        {!loading && trips.length > 0 && (
          <div className="my-trips__list">
            {trips.map((trip) => (
              <article className="my-trip" key={trip.id}>
                <header className="my-trip__header">
                  <div>
                    <small>{trip.destination}{trip.country ? " · " + trip.country : ""}</small>
                    <h2>{trip.name}</h2>
                  </div>
                  <span>{formatDate(trip.startDate)} – {formatDate(trip.endDate)}</span>
                </header>
                <div className="my-trip__facts">
                  <span>{trip.travelersCount}{trip.travelersCount === 5 ? "+" : ""} cestujících</span>
                  {trip.budget !== null && <span>Rozpočet {formatMoney(trip.budget, trip.currencyCode)}</span>}
                </div>
                {trip.wishes && <p className="my-trip__summary">{trip.wishes}</p>}
                <div className="my-trip__days">
                  {trip.days.map((day) => (
                    <section className="my-trip__day" key={day.dayNumber}>
                      <h3>Den {day.dayNumber} · {formatDate(day.dayDate)}</h3>
                      {day.title && <p>{day.title}</p>}
                      <ul>
                        {day.activities.map((activity, index) => (
                          <li key={trip.id + "-" + day.dayNumber + "-" + index}>
                            <strong>
                              {activity.startTime && activity.endTime
                                ? activity.startTime + "–" + activity.endTime + " · "
                                : ""}
                              {activity.title}
                            </strong>
                            {activity.placeName && <span>{activity.placeName}</span>}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <Footer />
      <BottomNav active="trips" />
    </>
  );
}
