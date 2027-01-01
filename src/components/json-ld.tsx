import { useLocale } from "next-intl";
import { siteOrigin } from "@/i18n/metadata";
import { getPathname } from "@/i18n/navigation";

type PageProps = { name: string; description: string } & ({ href: "/about"; ministry: string } | { href: "/privacy"; ministry?: never });

export function PageData({ href, name, description, ministry }: PageProps) {
    const locale = useLocale();
    const data = {
        "@type": href === "/about" ? "AboutPage" : "WebPage",
        name,
        description,
        inLanguage: locale,
        url: siteOrigin + getPathname({ locale, href }),
        about: ministry ? { "@type": "Organization", name: "7Source", description: ministry } : undefined,
    };
    return <JsonLd data={data} />;
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
    const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c");
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
