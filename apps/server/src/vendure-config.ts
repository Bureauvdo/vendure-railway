import { bvdoConfig } from '@bureauvdo/vendure-core';
import { VendureConfig } from '@vendure/core';

/**
 * Site-config. Vendure, Stripe, Mollie, assets, mail en dashboard komen uit
 * @bureauvdo/vendure-core (één versie-bump = update). Hier alleen wat deze shop anders doet.
 */
export const config: VendureConfig = bvdoConfig({
    dir: __dirname,
    plugins: [
        // Eigen plugins van deze shop, bv. MyPlugin.init({ ... })
    ],
    config: {
        // Afwijkingen van de core-config, bv. customFields: { Product: [...] }
    },
});
