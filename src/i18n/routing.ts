import { defineRouting } from "next-intl/routing";
import { DEFAULT_LOCALE, locales } from "./config";

/** One address per language: `/` in Portuguese, `/en` and `/es`. */
export const routing = defineRouting({
    locales,
    defaultLocale: DEFAULT_LOCALE,
    localePrefix: { mode: "as-needed", prefixes: { "es-419": "/es" } },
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
