# The Myco Doc — webshop

Webshop voor Mushroom Koffie 7-in-1. Next.js 16 (App Router), Prisma + Postgres, Mollie, eigen beheeromgeving.

## Lokaal draaien

```bash
npm install
npm run db:local        # lokale database (laat dit venster open)
npm run db:migrate      # tabellen aanmaken
npm run db:seed         # pakketten, voorraad 0, kortingscode WELKOM10
npm run admin:create -- jij@voorbeeld.nl
npm run dev             # http://localhost:3020
```

Zonder `MOLLIE_API_KEY` krijg je lokaal een testbetaalpagina in plaats van Mollie.
De lokale database kan maar één verbinding tegelijk aan: stop `npm run dev` voordat je
`db:seed` of `admin:create` draait.

Controles: `npm run typecheck`, `npm test`, `npm run build`.

## Live zetten (Vercel)

1. **Bedrijfsgegevens** invullen in `lib/shop-config.ts` (naam, adres, KvK, btw-nummer).
   Ze verschijnen in de footer, de voorwaarden en de mails. Wettelijk verplicht.
2. **Database**: maak een Postgres-database aan (Neon of Vercel Postgres) → `DATABASE_URL`.
3. **Mollie**: live-sleutel → `MOLLIE_API_KEY`. De webhook wordt per betaling meegestuurd.
4. **E-mail**: SMTP-gegevens → `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `MAIL_OWNER`.
5. **Reviewfoto's**: Vercel Blob-store koppelen → `BLOB_READ_WRITE_TOKEN`.
6. **Geheimen**: `AUTH_SECRET` en `CRON_SECRET` (elk minstens 32 willekeurige tekens).
7. `NEXT_PUBLIC_BASE_URL` = het https-adres van de winkel.
8. Deploy. Het buildcommando (`vercel-build`) voert de migraties uit.
9. Eenmalig, met de productie-`DATABASE_URL`: `npm run db:seed` en `npm run admin:create -- jij@voorbeeld.nl`.
10. Log in op `/admin`, zet de **voorraad** en loop de livegang-checklist op het overzicht na.
11. Doe één echte bestelling van begin tot eind (betalen, mail, verzenden) en betaal die terug via Mollie.

`/api/health` laat zien of de database bereikbaar is.

## Zo werkt het

- **Prijzen en voorraad** beheer je in `/admin/producten`. De server rekent elke bestelling zelf na.
- **Bestellingen**: na betaling (Mollie-webhook, plus één keer per dag een controle) gaat de voorraad omlaag
  en krijgt de klant een bevestiging. In `/admin/bestellingen` vul je de track & trace in.
- **Reviews**: alleen klanten met een betaalde bestelling krijgen, een paar dagen na verzending, een
  persoonlijke link. Reviews verschijnen pas na goedkeuring. Plaats ook kritische reviews.
- **Nieuwsbrief**: dubbele opt-in; export met afmeldlinks in `/admin/berichten`.
- Geen trackingcookies, dus geen cookiebanner nodig.

## Nog te controleren vóór livegang

- Btw-tarief (nu 9%) en de teksten in voorwaarden, privacy en verzending/retour: dit zijn sjablonen.
- De belofte "voor 22:00 besteld, morgen in huis" moet kloppen met je verzendafspraak.
- Gezondheidsclaims: alleen toegestane claims gebruiken (zie `legalDisclaimer` in `lib/shop-config.ts`).
