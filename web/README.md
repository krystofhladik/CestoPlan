# CestoPlan

Responzivní webová aplikace pro plánování cest. Web používá Next.js a TypeScript, databázi tvoří PostgreSQL a přístup k ní zajišťuje Prisma ORM.

## Spuštění lokálně

1. Spusť databázi a pgAdmin příkazem: docker compose up -d
2. Spusť web příkazy: npm install, potom npm run dev.
3. Ověř připojení na adrese http://localhost:3000/api/health/database

Odpověď {"ok":true,"database":"connected"} znamená, že aplikace komunikuje s PostgreSQL.

pgAdmin je na adrese http://localhost:5050. Místní přihlašovací údaje jsou v souboru .env. Připojení PostgreSQL je v pgAdminu přednastavené jako CestoPlan PostgreSQL.

## Databáze

- Prisma modely jsou v prisma/schema.prisma.
- Migrace jsou v prisma/migrations/.
- Místní proměnné a hesla jsou v .env; tento soubor neukládej na GitHub.
- PostgreSQL běží v Dockeru na portu 5432; pgAdmin na portu 5050.

Po změně modelů vytvoř a aplikuj migraci příkazem:
npx prisma migrate dev --name popis_zmeny

## Hlavní části databáze

- users a user_sessions – účty a přihlašovací relace
- trips – uložené cesty a údaje z plánovacího formuláře
- trip_days a activities – program cesty po dnech
- suggested_places – doporučená místa pro cestu
- packing_items – balicí seznam
