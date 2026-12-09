# Nieuwe shop

Tijd: ± 45 minuten tot een draaiende testshop op Railway.

1. **Repo:** maak `Bureauvdo/<klant>` aan als kopie van deze template
   (`gh repo create Bureauvdo/<klant> --private --template Bureauvdo/vendure-railway`).
2. **Lokaal:**
   ```bash
   npm ci
   cp apps/server/.env.example apps/server/.env      # DATABASE_URL naar een lokale database
   cp apps/storefront/.env.example apps/storefront/.env.local
   createdb <klant>
   npm run build -w server && npm run migrate -w server && npx -w server bvdo-vendure init
   npm run dev
   ```
   Dashboard: http://localhost:3000/dashboard, shop: http://localhost:3001.
3. **Railway:** zet `REPO` in `.railway/railway.ts` op de nieuwe repo, dan
   `railway link` (nieuw project) en `railway config apply`.
4. **Geheimen** (één keer, daarna nooit `VENDURE_ENCRYPTION_KEY` wijzigen):
   ```bash
   railway variables -s vendure --set "SUPERADMIN_USERNAME=superadmin" \
     --set "SUPERADMIN_PASSWORD=$(openssl rand -base64 24)" \
     --set "COOKIE_SECRET=$(openssl rand -hex 32)" \
     --set "VENDURE_ENCRYPTION_KEY=$(openssl rand -hex 32)"
   railway variables -s storefront --set "REVALIDATION_SECRET=$(openssl rand -hex 32)"
   ```
   Bewaar het superadmin-wachtwoord in de wachtwoordkluis.
5. **Eerste inrichting** op Railway: `railway run -s vendure npx -w server bvdo-vendure init`.
6. **Betalingen:** [PAYMENTS.md](PAYMENTS.md). **Mail:** SMTP-variabelen op `vendure`.
7. **fleet:** voeg de shop toe aan `sites.json` in `Bureauvdo/fleet` met `"type": "vendure"`
   en `templateBase` = `gh api repos/Bureauvdo/vendure-railway/commits/main -q .sha`.
