// Supported languages. What else each one needs is in .claude/rules/i18n.md.
export const locales = ["en", "pt-BR", "es-419"] as const;

export type Locale = (typeof locales)[number];

/** Where the addresses of each language start. */
export const prefixes = { en: "/en", "pt-BR": "/pt", "es-419": "/es" } as const satisfies Record<Locale, string>;

/** For requests that state no language, such as the robots that build the card of a shared link, and for old addresses without a prefix. */
export const DEFAULT_LOCALE: Locale = "pt-BR";

/** For visitors whose languages the site does not have. */
export const INTERNATIONAL_LOCALE: Locale = "en";

/** Remembers the language chosen in the menu, only for the next visit to `/`. */
export const LANGUAGE_COOKIE = "7source-language";

/** Dates of the site are read in this zone, the same on server and client. */
export const TIME_ZONE = "America/Sao_Paulo";

/** Each language's name written in the language itself (used by the switcher). */
export const localeNames: Record<Locale, string> = {
    en: "English",
    "pt-BR": "Português (Brasil)",
    "es-419": "Español (Latinoamérica)",
};
