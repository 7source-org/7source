import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { pageAddresses } from "@/i18n/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
    return (["/", "/about", "/privacy"] as const).flatMap((href) =>
        locales.map((locale) => {
            const { canonical, languages } = pageAddresses(locale, href);
            return { url: canonical, alternates: { languages } };
        }),
    );
}
