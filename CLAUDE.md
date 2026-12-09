# CLAUDE.md — Vendure-webshoptemplate (Bureau van den Oever)

Template voor webshops: **Vendure 3** (backend + dashboard) en een **Next.js-storefront**, op
Railway. Stripe en Mollie zitten ingebouwd. Lees dit helemaal voordat je iets wijzigt.

## Het model: Vendure zit in één package

```
@bureauvdo/vendure-core   (repo Bureauvdo/vendure-core, publiek op npm)
  └── alle @vendure/*-versies, Stripe- en Mollie-plugin, assets (Bucket), mail, dashboard,
      database, CORS, en de CLI bvdo-vendure (migrate / init / check / generate)

Bureauvdo/vendure-railway  (deze template)  →  één repo per klant
  apps/server      dunne Vendure-app: vendure-config.ts = bvdoConfig({ eigen plugins })
  apps/storefront  Next.js-shop (officiële Vendure-starter + NL + Stripe/Mollie-checkout)
```

**Een Vendure-update is één versie-bump van `@bureauvdo/vendure-core`.** Daarom:

1. **Nooit `@vendure/*` in `apps/server/package.json` zetten.** Ze komen via de core mee
   (npm hoist ze). Een eigen versie ernaast = twee Vendures = rare fouten.
2. **Config die voor elke shop geldt hoort in vendure-core**, niet in een site. Per site
   alleen `plugins` en `config` in `apps/server/src/vendure-config.ts`.
3. **Schema-wijziging (custom field, plugin met entity, Vendure-update) = migratie.**
   `npm run migrate:create -w server -- <naam>` (maakt een tijdelijke database naast je
   `DATABASE_URL`, draait de migraties en schrijft het verschil weg). Commit het bestand.
4. **Tailwind/design alleen in `apps/storefront`.** Het dashboard thema je via
   `vite.config.mts` (`theme`), niet met eigen CSS-hacks.
5. **Nooit committen:** `.env`, `.env.local`, `apps/server/static/`.

## Commando's

| Commando | Doet |
|---|---|
| `npm run dev` | server (:3000, dashboard op /dashboard) + storefront (:3001) |
| `npm run build` | server + dashboard + storefront |
| `npm run migrate -w server` | openstaande migraties draaien (Railway doet dit pre-deploy) |
| `npm run migrate:create -w server -- <naam>` | nieuwe migratie na een schema-wijziging |
| `npm run schema:check -w server` | faalt als het schema afwijkt van de migraties (CI) |
| `npx -w server bvdo-vendure init` | lege shop inrichten: EUR, prijzen incl. btw, btw 21/9/0, NL/BE/DE |
| `npm run generate:types -w storefront` | storefront-GraphQL-types uit de draaiende server |
| `npm run typecheck` | beide apps |

## Betalingen

Zie [docs/PAYMENTS.md](docs/PAYMENTS.md). Kort: in het dashboard een betaalmethode
aanmaken met code `mollie…` of `stripe…`; de storefront kiest de flow op dat voorvoegsel.

## Core vs site-specifiek (voor `fleet sync`)

| Core (komt uit de template) | Site-specifiek |
|---|---|
| `apps/server/src/index.ts`, `apps/server/vite.config.mts`, `apps/server/tsconfig.json` | `apps/server/src/vendure-config.ts`, eigen plugins in `apps/server/src/plugins/` |
| `apps/storefront/src/features/checkout/payments/**`, `src/features/orders/routes/payment-pending.tsx` | de rest van `apps/storefront/**` (design, pagina's, teksten) |
| `.github/workflows/ci.yml`, `.github/dependabot.yml`, `docs/*`, `CLAUDE.md` | `CLAUDE.site.md`, `.railway/railway.ts` |
| Gegenereerd: `apps/storefront/src/graphql-env.d.ts`, `package-lock.json` | `apps/server/src/migrations/*` |

Site-regels gaan in `CLAUDE.site.md`, nooit in dit bestand.

## Updaten

Zie [docs/UPDATING.md](docs/UPDATING.md): Vendure (via vendure-core), de storefront-starter,
en template-wijzigingen via fleet.

@CLAUDE.site.md
