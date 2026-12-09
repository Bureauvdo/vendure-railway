# Betalingen: Stripe en Mollie

Beide plugins zitten altijd in de server (`@bureauvdo/vendure-core`). Welke de klant gebruikt,
stel je in het **dashboard** in: Instellingen → Betaalmethoden → Nieuw.

De storefront kiest de flow op de **code** van de betaalmethode:

| Code begint met | Flow |
|---|---|
| `mollie` (bv. `mollie`, `mollie-ideal`) | klant gaat naar Mollie (iDEAL, kaart, Bancontact, …) en komt terug op de bevestigingspagina |
| `stripe` | Stripe Elements in de checkout (kaart, iDEAL, …) |
| iets anders | direct `addPaymentToOrder` (bv. `testbetaling` lokaal, of op rekening) |

## Mollie

1. Dashboard → betaalmethode, code `mollie`, handler **Mollie**.
2. API-sleutel: `test_…` om te testen, `live_…` bij livegang (Mollie-dashboard → Developers).
3. **Fallback redirect URL**: `https://<storefront>/nl/order-confirmation` (de storefront geeft
   per order zelf de juiste URL mee).
4. Webhook: de plugin geeft Mollie zelf `https://<PUBLIC_URL>/payments/mollie/…` mee. Zorg dat
   `PUBLIC_URL` (of het Railway-domein) klopt.

## Stripe

1. Dashboard → betaalmethode, code `stripe`, handler **Stripe**.
2. **API key** (`sk_…`) en **Webhook secret** (`whsec_…`). Ze worden versleuteld opgeslagen met
   `VENDURE_ENCRYPTION_KEY` (zet die één keer en wijzig hem nooit).
3. Stripe-dashboard → Webhooks → endpoint `https://<PUBLIC_URL>/payments/stripe`, events
   `payment_intent.succeeded` en `payment_intent.payment_failed`.
4. Storefront-variabele `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` = de `pk_…`-sleutel.

## Lokaal testen

`APP_ENV=dev` + `bvdo-vendure init` maakt een betaalmethode `testbetaling` (geen echte
betaling). Voor Mollie/Stripe-testmodus moet de server bereikbaar zijn voor hun webhooks:
gebruik een Railway-testomgeving of een tunnel (`cloudflared tunnel --url localhost:3000`) en zet
`PUBLIC_URL` op die URL.

## Na de betaling

De bevestigingspagina wacht tot de webhook de betaling in Vendure heeft gezet (ververst elke
2 s, max. 20 s). Komt er niets binnen (betaling afgebroken), dan krijgt de klant een knop
terug naar afrekenen.
