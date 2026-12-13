"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type HeaderUser = { id: number; name: string; email: string };

function AccountMenuStyles() {
  return <style jsx global>{`
    .account-menu { position: relative; justify-self: end; }
    .account-menu summary { list-style: none; display: flex; align-items: center; gap: 9px; padding: 7px 12px 7px 8px; border: 1px solid var(--line); border-radius: 999px; background: #fff; cursor: pointer; font-size: 12px; font-weight: 650; }
    .account-menu summary::-webkit-details-marker { display: none; }
    .account-avatar { width: 30px; height: 30px; display: grid; place-items: center; border-radius: 50%; background: var(--green); color: var(--ink); font-size: 13px; font-weight: 750; }
    .account-chevron { color: var(--muted); font-size: 10px; transition: transform 160ms ease; }
    .account-menu[open] .account-chevron { transform: rotate(180deg); }
    .account-popover { position: absolute; z-index: 8; top: calc(100% + 10px); right: 0; width: 250px; padding: 10px; border: 1px solid var(--line); border-radius: 14px; background: #fff; box-shadow: 0 14px 38px rgb(29 64 55 / 13%); animation: account-pop-in 160ms ease both; }
    .account-identity { display: grid; gap: 3px; padding: 10px 11px 13px; border-bottom: 1px solid var(--line); margin-bottom: 6px; }
    .account-identity strong { font-size: 13px; }
    .account-identity small { color: var(--muted); font-size: 11px; overflow-wrap: anywhere; }
    .account-popover a, .account-popover button, .menu-account button, .menu-account a { display: flex; width: 100%; align-items: center; gap: 10px; padding: 11px; border: 0; border-radius: 8px; background: transparent; color: var(--ink); text-align: left; font: inherit; font-size: 12px; cursor: pointer; }
    .account-popover a:hover, .account-popover button:hover, .menu-account a:hover, .menu-account button:hover { background: var(--paper); }
    .account-popover button, .menu-account button { color: #9e3c2a; }
    .account-popover button:disabled, .menu-account button:disabled { opacity: .6; cursor: wait; }
    .account-menu__error { display: block; padding: 8px 10px; color: #9e3c2a; font-size: 11px; }
    .menu-account { display: none; }
    @keyframes account-pop-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }
    @media (max-width: 900px) {
      .account-menu { display: none; }
      .menu-account { display: grid; border-bottom: 1px solid var(--line); margin-bottom: 5px; padding-bottom: 5px; }
      .menu-account__identity { padding: 10px 11px; display: grid; gap: 3px; }
      .menu-account__identity strong { font-size: 12px; }
      .menu-account__identity small { color: var(--muted); font-size: 10px; }
    }
    @media (prefers-reduced-motion: reduce) { .account-popover, .account-chevron { animation: none; transition: none; } }
  `}</style>;
}

export function Header() {
  const pathname = usePathname();
  const [selectedSection, setSelectedSection] = useState("");
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [accountError, setAccountError] = useState("");
  const accountMenu = useRef<HTMLDetailsElement>(null);
  const mobileMenu = useRef<HTMLDetailsElement>(null);
  const isDestinations = pathname === "/" && selectedSection === "destinace";
  const isHome = pathname === "/" && !isDestinations;
  const isPlan = pathname === "/plan";
  const isTrips = pathname === "/cesty";
  const isLogin = pathname === "/prihlaseni";

  useEffect(() => {
    let active = true;
    const refreshUser = async () => {
      try {
        const response = await fetch("/api/auth", { cache: "no-store" });
        const data = await response.json() as { user?: HeaderUser | null };
        if (active) setUser(response.ok ? data.user ?? null : null);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setAuthReady(true);
      }
    };
    const handleAuthChange = () => { void refreshUser(); };
    void refreshUser();
    window.addEventListener("auth-state-changed", handleAuthChange);
    return () => {
      active = false;
      window.removeEventListener("auth-state-changed", handleAuthChange);
    };
  }, [pathname]);

  async function signOut() {
    setSigningOut(true);
    setAccountError("");
    try {
      const response = await fetch("/api/auth", { method: "DELETE" });
      if (!response.ok) throw new Error("Odhlášení se nepodařilo. Zkuste to znovu.");
      setUser(null);
      accountMenu.current?.removeAttribute("open");
      mobileMenu.current?.removeAttribute("open");
      window.dispatchEvent(new Event("auth-state-changed"));
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : "Odhlášení se nepodařilo.");
    } finally {
      setSigningOut(false);
    }
  }

  return <>
    <AccountMenuStyles />
    <header className="header">
      <Link className="brand" href="/" onClick={() => setSelectedSection("")}>
        <b aria-hidden="true" className="brand-mark" style={{ width: 40, height: 40, borderRadius: 12 }}><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.8" /><path d="m17.6 6.8-3.1 6.7-6.7 3.1 3.1-6.7 6.7-3.1Z" /><path d="m10.9 9.9 3.6 3.6" /></svg></b>CestoPlan
      </Link>
      <nav className="desktop" aria-label="Hlavní navigace">
        <Link href="/" onClick={() => setSelectedSection("")} className={isHome ? "active" : ""} aria-current={isHome ? "page" : undefined}>Úvod</Link>
        <Link href="/#destinace" onClick={() => setSelectedSection("destinace")} className={isDestinations ? "active" : ""} aria-current={isDestinations ? "location" : undefined}>Zajímavá místa</Link>
        <span>Balicí seznam</span>
        <Link href="/cesty" className={isTrips ? "active" : ""} aria-current={isTrips ? "page" : undefined}>Moje cesty</Link>
      </nav>
      {authReady && user ? <details className="account-menu" ref={accountMenu}>
        <summary aria-label={`Účet uživatele ${user.name}`}>
          <span className="account-avatar" aria-hidden="true">{user.name.trim().charAt(0).toLocaleUpperCase("cs-CZ")}</span>
          <span>Ahoj, {user.name.split(/\s+/)[0]}</span><span className="account-chevron" aria-hidden="true">▾</span>
        </summary>
        <div className="account-popover">
          <div className="account-identity"><strong>{user.name}</strong><small>{user.email}</small></div>
          <Link href="/cesty" onClick={() => accountMenu.current?.removeAttribute("open")}>Moje cesty</Link>
          <button type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "Odhlašuji…" : "Odhlásit se"}</button>
          {accountError && <small className="account-menu__error" role="alert">{accountError}</small>}
        </div>
      </details> : authReady ? <Link className={isLogin ? "login active" : "login"} href="/prihlaseni" aria-current={isLogin ? "page" : undefined}>Přihlásit se</Link> : <span className="login" aria-hidden="true" />}
      <details className="menu" ref={mobileMenu}>
        <summary aria-label="Otevřít navigaci">☰</summary>
        <nav>
          {authReady && user && <div className="menu-account">
            <div className="menu-account__identity"><strong>Ahoj, {user.name.split(/\s+/)[0]}</strong><small>{user.email}</small></div>
            <Link href="/cesty" onClick={() => mobileMenu.current?.removeAttribute("open")}>Moje cesty</Link>
            <button type="button" onClick={signOut} disabled={signingOut}>{signingOut ? "Odhlašuji…" : "Odhlásit se"}</button>
            {accountError && <small className="account-menu__error" role="alert">{accountError}</small>}
          </div>}
          <Link href="/" onClick={() => setSelectedSection("")} className={isHome ? "active" : ""} aria-current={isHome ? "page" : undefined}>Úvod</Link>
          <Link href="/#destinace" onClick={() => setSelectedSection("destinace")} className={isDestinations ? "active" : ""} aria-current={isDestinations ? "location" : undefined}>Zajímavá místa</Link>
          <Link href="/plan/destinace" aria-current={isPlan ? "page" : undefined}>Naplánovat cestu</Link>
          {authReady && !user && <Link href="/prihlaseni" aria-current={isLogin ? "page" : undefined}>Přihlásit se</Link>}
        </nav>
      </details>
    </header>
  </>;
}

export function Footer() {
  return <footer className="footer"><b>CestoPlan · Cesta začíná dobrým plánem.</b><span>Školní návrh · 2026</span></footer>;
}

export function BottomNav({ active }: { active: string }) {
  return <nav className="bottom-nav" aria-label="Rychlá navigace">
    <Link className={active === "home" ? "on" : ""} href="/">⌂<small>Domů</small></Link>
    <Link className={active === "plan" ? "on" : ""} href="/plan/destinace">⌁<small>Plán</small></Link>
    <Link href="/#destinace">◎<small>Místa</small></Link>
    <Link className={active === "trips" ? "on" : ""} href="/cesty">♧<small>Cesty</small></Link>
  </nav>;
}

