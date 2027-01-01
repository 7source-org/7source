import { getLocale, getTranslations } from "next-intl/server";
import { Advenia } from "@/components/home/advenia";
import { Free } from "@/components/home/free";
import { Opening } from "@/components/home/opening";
import { Plans } from "@/components/home/plans";
import { PuzzleShaper } from "@/components/home/puzzleshaper";
import { Team } from "@/components/home/team";
import { JsonLd } from "@/components/json-ld";
import { pageMetadata, siteOrigin } from "@/i18n/metadata";
import { getPathname } from "@/i18n/navigation";

export async function generateMetadata() {
    const [locale, t] = await Promise.all([getLocale(), getTranslations("Home")]);
    return pageMetadata(locale, "/", t("title"), t("description"));
}

export default async function HomePage() {
    const [locale, t, footer] = await Promise.all([getLocale(), getTranslations("Home"), getTranslations("Footer")]);
    const url = siteOrigin + getPathname({ locale, href: "/" });
    return (
        <>
            <JsonLd data={{ "@type": "Organization", name: "7Source", description: footer("ministry"), url }} />
            <JsonLd data={{ "@type": "WebSite", name: "7Source", description: t("description"), url, inLanguage: locale }} />
            <Opening />
            <Advenia />
            <PuzzleShaper />
            <Plans />
            <Free />
            <Team />
        </>
    );
}
