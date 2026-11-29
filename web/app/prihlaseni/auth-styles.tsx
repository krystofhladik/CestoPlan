export function AuthStyles() {
  return <style jsx global>{`
    .accounts.auth-layout { display: flex; justify-content: center; }
    .auth-card { width: min(100%, 560px); min-height: 565px; display: flex; flex-direction: column; padding: 28px 34px; box-shadow: 0 18px 48px rgb(29 64 55 / 7%); }
    .auth-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; padding: 5px; margin-bottom: 28px; background: #f5f3ee; border: 1px solid var(--line); border-radius: 12px; }
    .auth-switch button { min-height: 42px; border: 0; border-radius: 8px; background: transparent; color: var(--muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; transition: color 180ms ease, background 180ms ease, box-shadow 180ms ease, transform 180ms ease; }
    .auth-switch button:hover:not(:disabled) { color: var(--ink); }
    .auth-switch button[aria-pressed="true"] { background: white; color: var(--ink); box-shadow: 0 2px 8px rgb(29 64 55 / 10%); }
    .auth-switch button:active:not(:disabled) { transform: scale(.985); }
    .auth-switch button:focus-visible { outline: 2px solid var(--orange); outline-offset: 2px; }
    .auth-switch button:disabled { cursor: wait; }
    .auth-panel { flex: 1; animation: auth-panel-enter 300ms cubic-bezier(.2,.75,.25,1) both; }
    @keyframes auth-panel-enter { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
    .auth-card h2 { margin-top: 13px; }
    .auth-card > .privacy { display: block; margin-top: auto; padding-top: 24px; }
    .auth-card form .primary { width: 100%; justify-content: center; }
    .auth-card .between { justify-content: flex-end; margin-top: -7px; }
    .auth-card .check.terms { align-items: flex-start; line-height: 1.5; }
    .auth-card .check.terms input { margin-top: 1px; }
    @media (max-width: 620px) {
      .auth-card { width: 100%; min-height: 0; padding: 20px 18px; }
      .auth-switch { margin-bottom: 24px; }
      .auth-card > .privacy { padding-top: 22px; }
    }
    @media (prefers-reduced-motion: reduce) { .auth-panel { animation: none; } }
  `}</style>;
}
