import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { INTERNATIONAL_LOCALE, locales, type Locale } from "./config";
import { getPathname } from "./navigation";

export const siteOrigin = "https://7source.org";
type PageHref = Parameters<typeof getPathname>[0]["href"];

export function pageAddresses(locale: Locale, href: PageHref) {
    const address = (language: Locale) => siteOrigin + getPathname({ locale: language, href });
    return {
        canonical: address(locale),
        languages: {
            ...Object.fromEntries(locales.map((language) => [language === "es-419" ? "es" : language, address(language)])),
            "x-default": address(INTERNATIONAL_LOCALE),
        },
    };
}

export async function pageMetadata(locale: Locale, href: PageHref, title: string, description: string): Promise<Metadata> {
    const t = await getTranslations({ locale, namespace: "Sharing" });
    const image = { url: siteOrigin + "/brand/sharing.png", alt: t("alt") };
    const alternates = pageAddresses(locale, href);
    return {
        title: { absolute: title },
        description,
        openGraph: { title, description, url: alternates.canonical, images: [{ ...image, width: 1200, height: 630 }] },
        twitter: { card: "summary_large_image", title, description, images: [image] },
        alternates,
    };
}
