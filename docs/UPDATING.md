# Updaten

Drie soorten updates, elk met één plek waar je het doet.

## 1. Vendure (en Stripe/Mollie-plugin, mail, assets, dashboard)

Alles zit in **`@bureauvdo/vendure-core`** (repo `Bureauvdo/vendure-core`).

1. In vendure-core: Dependabot opent een PR met de nieuwe `@vendure/*`-versies (gegroepeerd).
   CI daar start een test-shop tegen Postgres. Groen → mergen.
2. Release: `npm version minor` (of `patch`) en `git push --follow-tags`. De workflow
   publiceert naar npm.
3. De shops krijgen maandag een Dependabot-PR `@bureauvdo/vendure-core x → y`.
   - **Groen** (geen schema-wijziging): mergt vanzelf, Railway deployt.
   - **Rood op "Schema gelijk aan de migraties"**: deze Vendure-versie wijzigt het
     databaseschema. Sluit de Dependabot-PR's en rol uit met fleet (hieronder).

Vendure-versie met migratie, op alle shops in één keer (vanuit de fleet-repo, met een lokale
Postgres in `DATABASE_URL` waar je databases mag aanmaken):

```bash
./fleet run --type vendure -m "chore(deps): Vendure 3.9 + migratie" -- '
  npm i -w server --save-exact @bureauvdo/vendure-core@0.3.0 &&
  npm run build -w server &&
  npx -w server bvdo-vendure generate vendure-3-9
'
```

`generate` draait per shop de bestaande migraties op een tijdelijke database en schrijft het
verschil als migratie, dus inclusief de eigen custom fields van die shop. De CI van elke shop
controleert daarna build, migraties en schema; groen = automerge, Railway draait de migratie
pre-deploy.

**Major (Vendure 4):** nooit automatisch. Eerst in vendure-core op een branch, met de
migration guide van Vendure, dan één testshop, dan fleet.

## 2. Storefront-starter

`apps/storefront` is de officiële
[nextjs-starter-vendure](https://github.com/vendurehq/nextjs-starter-vendure). Upstream-
wijzigingen nemen we op in **deze template** (zie de upgrade-flow van de starter in
`apps/storefront/docs/upgrades.md`), daarna gaan ze met `fleet sync` naar de shops.
Per shop is de storefront het eigen design; sync zet die bestanden nooit over (zie de
core/site-tabel in `CLAUDE.md`).

## 3. Template-wijzigingen (CI, docs, server-entry, checkout-betalingen)

Commit in `Bureauvdo/vendure-railway`, dan vanuit fleet:

```bash
./fleet sync --type vendure
```

CI-wijzigingen: in `.github/workflows/vendure-ci.yml`, via een PR naar main en daarna
`ci-v1` fast-forwarden. Geldt dan direct voor alle shops.
