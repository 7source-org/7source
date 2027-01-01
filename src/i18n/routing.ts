import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, locales, prefixes } from "./config";

/** One address per language: `/pt`, `/en` and `/es`. `/` only chooses between them (`src/i18n/entry.ts`). */
export const routing = defineRouting({
    locales,
    defaultLocale: DEFAULT_LOCALE,
    localePrefix: { mode: "always", prefixes },
    localeDetection: false,
    localeCookie: false,
    // HTML metadata owns alternates, including the Spanish hreflang "es".
    alternateLinks: false,
    pathnames: {
        "/about": { "pt-BR": "/sobre", en: "/about", "es-419": "/acerca-de" },
        "/privacy": { "pt-BR": "/privacidade", en: "/privacy", "es-419": "/privacidad" },
        "/": "/",
    },
});
