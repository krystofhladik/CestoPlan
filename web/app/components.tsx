"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  const [selectedSection, setSelectedSection] = useState("");
  const isDestinations = pathname === "/" && selectedSection === "destinace";
  const isHome = pathname === "/" && !isDestinations;
  const isPlan = pathname === "/plan";
  const isLogin = pathname === "/prihlaseni";

  return (
    <header className="header">
      <Link className="brand" href="/" onClick={() => setSelectedSection("")}>
        <b aria-hidden="true">◉</b>CestoPlan
      </Link>
      <nav className="desktop" aria-label="Hlavní navigace">
        <Link href="/" onClick={() => setSelectedSection("")} className={isHome ? "active" : ""} aria-current={isHome ? "page" : undefined}>Úvod</Link>
        <Link href="/#destinace" onClick={() => setSelectedSection("destinace")} className={isDestinations ? "active" : ""} aria-current={isDestinations ? "location" : undefined}>Zajímavá místa</Link>
        <span>Balicí seznam</span>
        <Link href="/plan" className={isPlan ? "active" : ""} aria-current={isPlan ? "page" : undefined}>Moje cesty</Link>
      </nav>
      <Link className={isLogin ? "login active" : "login"} href="/prihlaseni" aria-current={isLogin ? "page" : undefined}>
        Přihlásit se
      </Link>
      <details className="menu">
        <summary aria-label="Otevřít navigaci">☰</summary>
        <nav>
          <Link href="/" onClick={() => setSelectedSection("")} className={isHome ? "active" : ""} aria-current={isHome ? "page" : undefined}>Úvod</Link>
          <Link href="/#destinace" onClick={() => setSelectedSection("destinace")} className={isDestinations ? "active" : ""} aria-current={isDestinations ? "location" : undefined}>Zajímavá místa</Link>
          <Link href="/plan" aria-current={isPlan ? "page" : undefined}>Naplánovat cestu</Link>
          <Link href="/prihlaseni" aria-current={isLogin ? "page" : undefined}>Přihlásit se</Link>
        </nav>
      </details>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <b>CestoPlan · Cesta začíná dobrým plánem.</b>
      <span>Školní návrh · 2026</span>
    </footer>
  );
}

export function BottomNav({ active }: { active: string }) {
  return (
    <nav className="bottom-nav" aria-label="Rychlá navigace">
      <Link className={active === "home" ? "on" : ""} href="/">
        ⌂<small>Domů</small>
      </Link>
      <Link className={active === "plan" ? "on" : ""} href="/plan">
        ⌁<small>Plán</small>
      </Link>
      <Link href="/#destinace">
        ◎<small>Místa</small>
      </Link>
      <span>
        ♧<small>Cesty</small>
      </span>
    </nav>
  );
}