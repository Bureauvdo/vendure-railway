import { vendureDashboardPlugin } from '@vendure/dashboard/vite';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const root = dirname(fileURLToPath(import.meta.url));

// Het dashboard draait op dezelfde host als de API (/dashboard), dus in productie
// vindt het de Admin API zelf ('auto'). Alleen lokaal wijzen we naar :3000.
export default defineConfig({
    base: '/dashboard',
    build: { outDir: 'dist/dashboard' },
    plugins: [
        vendureDashboardPlugin({
            vendureConfigPath: resolve(root, 'src/vendure-config.ts'),
            api: process.env.APP_ENV === 'dev' ? { host: 'http://localhost', port: 3000 } : undefined,
            gqlOutputPath: './src/gql',
        }),
    ],
    resolve: { alias: { '@/gql': resolve(root, 'src/gql/graphql.ts') } },
});
