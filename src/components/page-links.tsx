"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const pages = [
    ["tools", { pathname: "/", hash: "advenia" }],
    ["about", "/about"],
    ["contact", { pathname: "/about", hash: "contact" }],
] as const;

/** Next.js scrolls to a section only when the address changes: a link to the section already in the address scrolls here. */
function scrollToCurrentSection({ currentTarget, ctrlKey, metaKey, shiftKey, altKey }: React.MouseEvent<HTMLAnchorElement>) {
    // The browser opens these in another tab or window, or saves them.
    if (ctrlKey || metaKey || shiftKey || altKey) return;
    if (currentTarget.href === location.href) document.getElementById(currentTarget.hash.slice(1))?.scrollIntoView();
}

/** The links every visitor finds in the header, the phone menu and the footer. */
export function PageLinks({ className, onNavigate }: { className: string; onNavigate?: () => void }) {
    const t = useTranslations("Header");
    const pathname = usePathname();
    return pages.map(([page, href]) => (
        <Link
            key={page}
            href={href}
            onClick={(event) => {
                scrollToCurrentSection(event);
                onNavigate?.();
            }}
            aria-current={href === pathname ? "page" : undefined}
            className={className}>
            {t(page)}
        </Link>
    ));
}
