import { Suspense } from "react";
import DestinationPicker from "./destination-picker";

async function DestinationContent({ searchParams }: { searchParams: Promise<{ destination?: string | string[] }> }) {
  const search = await searchParams;
  const destination = Array.isArray(search.destination) ? search.destination[0] : search.destination;
  return <DestinationPicker initialDestination={destination} />;
}

export default function DestinationPage({ searchParams }: { searchParams: Promise<{ destination?: string | string[] }> }) {
  return <Suspense fallback={<main className="shell plan"><p role="status">Načítám destinace…</p></main>}><DestinationContent searchParams={searchParams} /></Suspense>;
}
