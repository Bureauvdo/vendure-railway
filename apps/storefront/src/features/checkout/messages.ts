import type {MessageLoaders} from '@/platform/i18n/messages';

export const checkoutMessageLoaders: MessageLoaders = {
    nl: () => import('./messages/nl.json'),
    en: () => import('./messages/en.json'),
    de: () => import('./messages/de.json'),
};
