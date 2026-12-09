// Draait in het build-script zelf (geen prebuild: .npmrc heeft ignore-scripts=true).
// Next.js prerendert met echte data uit Vendure, dus de build heeft een draaiende shop-API nodig.
// Op Railway bouwt de storefront van een nieuwe shop tegelijk met de eerste vendure-deploy: wacht max. 10 min.
const url = process.env.VENDURE_SHOP_API_URL || process.env.NEXT_PUBLIC_VENDURE_SHOP_API_URL;
const up = () =>
    fetch(url, {method: 'POST', headers: {'content-type': 'application/json'}, body: '{"query":"{ activeChannel { code } }"}'}).then(r => r.ok, () => false);
for (let i = 0; url && i < 120 && !(await up()); i++) {
    if (i === 0) console.log(`Wachten op ${url} ...`);
    await new Promise(r => setTimeout(r, 5000));
}
