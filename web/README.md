# CestoPlan

Responzivní webová aplikace pro plánování cest. Web používá Next.js a TypeScript. Účty, hesla a přihlašovací relace spravuje Supabase Auth; profil a cestovní plány ukládá PostgreSQL přes Prisma ORM.

## Spuštění lokálně

1. V souboru `.env` nastav připojení databáze (`DATABASE_URL`, `DIRECT_URL`) a Supabase Auth (`AUTH_SUPABASE_URL`, `AUTH_SUPABASE_PUBLISHABLE_KEY`).
2. Spusť `npm install` a potom `npm run dev`.
3. Ověř připojení na adrese http://localhost:3000/api/health/database. Odpověď `{"ok":true,"database":"connected"}` znamená, že aplikace komunikuje s PostgreSQL.

Projekt můžeš spustit s místním PostgreSQL přes `docker compose up -d`; pgAdmin je potom na adrese http://localhost:5050. Místní přihlašovací údaje jsou v `.env`. Připojení PostgreSQL je v pgAdminu přednastavené jako CestoPlan PostgreSQL.

## Databáze

- Prisma modely jsou v `prisma/schema.prisma`.
- Migrace jsou v `prisma/migrations/`.
- `auth.users` obsahuje účty Supabase Auth a ověřené e-maily. Supabase bezpečně hashují hesla a spravuje přihlašovací relace.
- `users` obsahuje profil aplikace propojený s účtem Auth přes `auth_user_id`.
- `trips` ukládá cesty a údaje z plánovacího formuláře.
- `trip_days` a `activities` obsahují program cesty po dnech.
- `suggested_places` obsahuje doporučená místa pro cestu.
- `packing_items` obsahuje balicí seznam.
- Proměnné a hesla patří do `.env`; tento soubor neukládej na GitHub.

Pro lokální databázové změny vytvoř migraci příkazem `npx prisma migrate dev --name popis_zmeny`.

## Potvrzovací e-maily

Potvrzení e-mailu je zapnuté. Výchozí e-mailová služba Supabase posílá zprávy jen na adresy členů organizace a má přísné limity. Pro registraci dalších uživatelů nastav vlastní SMTP v Supabase Authentication.
