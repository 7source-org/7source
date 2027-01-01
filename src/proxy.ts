import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Only the address selects the language. Pages publish their own hreflang metadata.
export default createMiddleware(routing);

export const config = {
    // Skip reserved segments and every file type the site serves, so that adding an asset to public/ needs no change here.
    // Other addresses with dots, such as old .html pages, still need a localized 404.
    matcher: "/((?!(?:api|_next|_vercel)(?:/|$)|.*\\.(?:avif|gif|ico|jpe?g|png|svg|webp|mp4|webm|woff2|pdf|txt|xml|json|webmanifest)$).*)",
};
