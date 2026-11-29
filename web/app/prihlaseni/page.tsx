"use client";
import { useState, type FormEvent } from "react";
import { BottomNav, Footer, Header } from "../components";
import { AuthStyles } from "./auth-styles";

type AuthResult = { error?: string; needsEmailConfirmation?: boolean; user?: { id?: number; name: string; email: string } };
type AuthMode = "login" | "register";
type NoticeKind = "success" | "error" | "info";
type AuthNoticeData = { type: NoticeKind; title: string; message: string };

async function sendAuth(action: AuthMode, values: Record<string, string | boolean>) {
  const response = await fetch("/api/auth", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...values }),
  });
  return { response, result: (await response.json()) as AuthResult };
}

function AuthNotice({ notice }: { notice: AuthNoticeData | null }) {
  if (!notice) return null;
  const icon = notice.type === "success" ? "✓" : notice.type === "error" ? "!" : "i";
  return (
    <div className={`auth-notice auth-notice--${notice.type}`} role={notice.type === "error" ? "alert" : "status"} aria-live={notice.type === "error" ? "assertive" : "polite"}>
      <span className="auth-notice__icon" aria-hidden="true">{icon}</span>
      <span className="auth-notice__copy"><strong>{notice.title}</strong><span>{notice.message}</span></span>
    </div>
  );
}

export default function Account() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [loginNotice, setLoginNotice] = useState<AuthNoticeData | null>(null);
  const [registerNotice, setRegisterNotice] = useState<AuthNoticeData | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);
  const [registerBusy, setRegisterBusy] = useState(false);

  function changeMode(nextMode: AuthMode) {
    if (loginBusy || registerBusy) return;
    setMode(nextMode);
    setLoginNotice(null);
    setRegisterNotice(null);
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginNotice(null);
    const form = new FormData(event.currentTarget);
    try {
      const { response, result } = await sendAuth("login", {
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      setLoginNotice(response.ok
        ? { type: "success", title: "Přihlášení proběhlo", message: `Vítejte zpátky, ${result.user?.name ?? ""}.` }
        : { type: "error", title: "Přihlášení se nepodařilo", message: result.error ?? "Zkontrolujte e-mail a heslo a zkuste to znovu." });
      if (response.ok) window.dispatchEvent(new Event("auth-state-changed"));
    } catch {
      setLoginNotice({ type: "error", title: "Server právě neodpovídá", message: "Zkuste to prosím znovu za chvíli." });
    } finally {
      setLoginBusy(false);
    }
  }

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRegisterBusy(true);
    setRegisterNotice(null);
    const form = new FormData(event.currentTarget);
    try {
      const { response, result } = await sendAuth("register", {
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      setRegisterNotice(response.ok
        ? (result.needsEmailConfirmation
          ? { type: "info", title: "Potvrďte e-mail", message: "Účet je založený. Otevřete odkaz v potvrzovacím e-mailu a potom se přihlaste." }
          : { type: "success", title: "Účet je vytvořený", message: "Registrace proběhla úspěšně." })
        : { type: "error", title: "Registraci se nepodařilo dokončit", message: result.error ?? "Zkontrolujte zadané údaje a zkuste to znovu." });
      if (response.ok && !result.needsEmailConfirmation) window.dispatchEvent(new Event("auth-state-changed"));
    } catch {
      setRegisterNotice({ type: "error", title: "Server právě neodpovídá", message: "Zkuste to prosím znovu za chvíli." });
    } finally {
      setRegisterBusy(false);
    }
  }

  const busy = loginBusy || registerBusy;

  return <>
    <AuthStyles />
    <Header />
    <main className="shell account">
      <div className="intro">
        <small className="eyebrow">VŠECHNY CESTY NA JEDNOM MÍSTĚ</small>
        <h1>Váš další příběh začíná tady</h1>
        <p>Přihlaste se ke svým plánům, nebo si vytvořte nový účet.</p>
      </div>
      <div className="accounts auth-layout">
        <section className="account-card auth-card" aria-label="Účet CestoPlan">
          <div className="auth-switch" aria-label="Vyberte přihlášení nebo registraci">
            <button type="button" aria-pressed={mode === "login"} onClick={() => changeMode("login")} disabled={busy}>Přihlášení</button>
            <button type="button" aria-pressed={mode === "register"} onClick={() => changeMode("register")} disabled={busy}>Registrace</button>
          </div>
          <div key={mode} className="auth-panel">
            {mode === "login" ? <>
              <span className="pill green">Už mám účet</span>
              <h2>Vítejte zpátky</h2>
              <p>Vaše uložené cesty už na vás čekají.</p>
              <form onSubmit={login}>
                <label>E-mail<input name="email" type="email" placeholder="vas@email.cz" autoComplete="email" required /></label>
                <label>Heslo<input name="password" type="password" placeholder="Zadejte heslo" autoComplete="current-password" required /></label>
                <div className="between">
                  <button type="button" className="forgot" onClick={() => setLoginNotice({ type: "info", title: "Obnova hesla", message: "Obnovení hesla zatím není v aplikaci dostupné." })}>Zapomenuté heslo?</button>
                </div>
                <button className="primary" type="submit" disabled={loginBusy}>{loginBusy ? "Přihlašuji…" : "Přihlásit se →"}</button>
                <AuthNotice notice={loginNotice} />
              </form>
            </> : <>
              <span className="pill">Jsem tu poprvé</span>
              <h2>Vytvořte si účet</h2>
              <p>Ukládejte plány a mějte přípravy přehledně pohromadě.</p>
              <form onSubmit={register}>
                <label>Jméno<input name="name" type="text" placeholder="Jak vám máme říkat?" autoComplete="name" maxLength={100} required /></label>
                <label>E-mail<input name="email" type="email" placeholder="Váš e-mail" autoComplete="email" required /></label>
                <label>Heslo<input name="password" type="password" placeholder="Vytvořte si heslo" autoComplete="new-password" minLength={8} maxLength={128} required /><small>Alespoň 8 znaků, jedno číslo a jedno velké písmeno.</small></label>
                <label className="check terms"><input type="checkbox" required />Souhlasím s podmínkami a ochranou osobních údajů.</label>
                <button className="primary" type="submit" disabled={registerBusy}>{registerBusy ? "Vytvářím účet…" : "Vytvořit účet →"}</button>
                <AuthNotice notice={registerNotice} />
              </form>
            </>}
          </div>
          <small className="privacy">♙ &nbsp; Vaše plány jsou jen vaše.</small>
        </section>
      </div>
      <div className="benefits">
        <span>♧ &nbsp; Uložené plány na jednom místě</span><span>☷ &nbsp; Vlastní balicí seznam</span><span>◎ &nbsp; Více prostoru pro zážitky</span>
      </div>
    </main>
    <Footer /><BottomNav active="trips" />
  </>;
}
