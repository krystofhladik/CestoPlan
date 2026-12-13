import { Suspense } from "react";
import Plan from "./planner";

export default function PlanPage({ searchParams }: { searchParams: Promise<{ destination?: string | string[] }> }) {
  return <Suspense fallback={<main className="shell plan"><p role="status">Načítám formulář…</p></main>}><Plan searchParams={searchParams} /></Suspense>;
}
