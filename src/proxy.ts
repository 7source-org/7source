import createMiddleware from "next-intl/middleware";
import { type NextRequest, NextResponse } from "next/server";
import { LANGUAGE_COOKIE, prefixes } from "./i18n/config";
import { entryLocale } from "./i18n/entry";
import { routing } from "./i18n/routing";

const localized = createMiddleware(routing);

// Only `/` looks at the visitor's language. Every other address has its own. Pages publish their own hreflang metadata.
export default function proxy(request: NextRequest) {
    if (request.nextUrl.pathname !== "/") return localized(request);
    const locale = entryLocale(request.cookies.get(LANGUAGE_COOKIE)?.value, request.headers.get("accept-language"));
    const target = new URL(prefixes[locale], request.url);
    target.search = request.nextUrl.search;
    // Temporary and never stored: the answer changes from one visitor to the next
    return NextResponse.redirect(target, {
        status: 307,
        headers: { "Cache-Control": "private, no-store", Vary: "Accept-Language, Cookie" },
    });
}

export const config = {
    // Skip reserved segments and every file type the site serves, so that adding an asset to public/ needs no change here.
    // Other addresses with dots, such as old .html pages, still need a localized 404.
    matcher: "/((?!(?:api|_next|_vercel)(?:/|$)|.*\\.(?:avif|gif|ico|jpe?g|png|svg|webp|mp4|webm|woff2|pdf|txt|xml|json|webmanifest)$).*)",
};
