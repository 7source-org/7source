"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const pages = [
    ["tools", { pathname: "/", hash: "advenia" }],
    ["about", "/about"],
    ["contact", { pathname: "/about", hash: "contact" }],
] as const;

/** The links every visitor finds in the header, the phone menu and the footer. */
export function PageLinks({ className, onNavigate }: { className: string; onNavigate?: () => void }) {
    const t = useTranslations("Header");
    const pathname = usePathname();
    return pages.map(([page, href]) => (
        <Link key={page} href={href} onClick={onNavigate} aria-current={href === pathname ? "page" : undefined} className={className}>
            {t(page)}
        </Link>
    ));
}
