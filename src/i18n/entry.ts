import { hasLocale } from "next-intl";
import { DEFAULT_LOCALE, INTERNATIONAL_LOCALE, type Locale, locales } from "./config";

/** The language that `/` opens in: the one chosen before, then the browser's, by its order of preference. */
export function entryLocale(chosen: string | undefined, acceptLanguage: string | null): Locale {
    if (hasLocale(locales, chosen)) return chosen;
    const stated = (acceptLanguage ?? "")
        .split(",")
        .map((entry) => {
            const [tag, ...params] = entry.trim().toLowerCase().split(";");
            const weight = params.map((param) => param.trim()).find((param) => param.startsWith("q="));
            return { language: tag.trim().split("-")[0], weight: weight ? Number(weight.slice(2)) : 1 };
        })
        .filter(({ language, weight }) => language && language !== "*" && weight > 0)
        .sort((a, b) => b.weight - a.weight);
    if (stated.length === 0) return DEFAULT_LOCALE;
    for (const { language } of stated) {
        const match = locales.find((locale) => locale.split("-")[0] === language);
        if (match) return match;
    }
    return INTERNATIONAL_LOCALE;
}
