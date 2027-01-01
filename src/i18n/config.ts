// Supported languages. To add one: create messages/<locale>.json (same keys as en.json)
// and add it here with its display name.
export const locales = ["en", "pt-BR", "es-419"] as const;

export type Locale = (typeof locales)[number];

/** All addresses without a locale prefix are Portuguese. */
export const DEFAULT_LOCALE: Locale = "pt-BR";

/** Dates of the site are read in this zone, the same on server and client. */
export const TIME_ZONE = "America/Sao_Paulo";

/** Each language's name written in the language itself (used by the switcher). */
export const localeNames: Record<Locale, string> = {
    en: "English",
    "pt-BR": "Português (Brasil)",
    "es-419": "Español (Latinoamérica)",
};
