import { bucket, defineRailway, github, postgres, preserve, project, service } from 'railway/iac';

/**
 * Infrastructuur van één shop: Postgres + Bucket + Vendure (API + dashboard) + storefront.
 * autopilot (`provision <naam> --type vendure`) zet REPO op de shop-repo, past dit toe en maakt daarna
 * de domeinen en de geheimen aan. Handmatig: REPO aanpassen, `railway link`, `railway config apply`.
 * Geheimen staan niet hier: preserve() houdt de waarde die in Railway is gezet.
 */
const REPO = 'Bureauvdo/vendure-railway';
const REGION = 'europe-west4-drams3a';

export default defineRailway(() => {
    const db = postgres('Postgres', { region: REGION });
    const assets = bucket('Bucket', { region: 'ams' });

    const server = service('vendure', {
        source: github(REPO, { branch: 'main', checkSuites: true }),
        build: { buildCommand: 'npm ci && npm run build -w server' },
        preDeploy: 'npm run predeploy -w server', // migraties + eerste inrichting (idempotent)
        start: 'npm run start -w server',
        healthcheck: '/health',
        env: {
            NODE_ENV: 'production',
            PORT: '3000', // de Railway-domeinen wijzen naar 3000
            DATABASE_URL: db.env.DATABASE_URL,
            S3_BUCKET: '${{Bucket.BUCKET}}',
            S3_ENDPOINT: '${{Bucket.ENDPOINT}}',
            S3_REGION: '${{Bucket.REGION}}',
            S3_ACCESS_KEY_ID: '${{Bucket.ACCESS_KEY_ID}}',
            S3_SECRET_ACCESS_KEY: '${{Bucket.SECRET_ACCESS_KEY}}',
            STOREFRONT_URL: 'https://${{storefront.RAILWAY_PUBLIC_DOMAIN}}',
            SUPERADMIN_USERNAME: preserve(),
            SUPERADMIN_PASSWORD: preserve(),
            COOKIE_SECRET: preserve(),
            VENDURE_ENCRYPTION_KEY: preserve(),
            EMAIL_FROM: preserve(),
            EMAIL_FROM_NAME: preserve(),
            SMTP_HOST: preserve(),
            SMTP_PORT: preserve(),
            SMTP_USER: preserve(),
            SMTP_PASS: preserve(),
        },
    });

    const storefront = service('storefront', {
        source: github(REPO, { branch: 'main', checkSuites: true }),
        build: { buildCommand: 'npm ci && npm run build -w storefront' },
        start: 'npm run start -w storefront',
        env: {
            NODE_ENV: 'production',
            PORT: '3000',
            // publiek, niet het private netwerk: dat bestaat niet tijdens de build (Next.js prerendert met data)
            VENDURE_SHOP_API_URL: 'https://${{vendure.RAILWAY_PUBLIC_DOMAIN}}/shop-api',
            NEXT_PUBLIC_SITE_URL: 'https://${{storefront.RAILWAY_PUBLIC_DOMAIN}}',
            VENDURE_CHANNEL_TOKEN: '__default_channel__',
            REVALIDATION_SECRET: preserve(),
            NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: preserve(),
        },
    });

    return project('webshop', { resources: [db, assets, server, storefront] });
});
