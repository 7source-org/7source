import type { Locale } from "./config";
import { getPathname } from "./navigation";
import { routing } from "./routing";

type Page = keyof typeof routing.pathnames;

/** The same page in another language, or that language's home page when the address is unknown. */
export function languageAddress(locale: Locale, pathname: string) {
    const href = (Object.keys(routing.pathnames) as Page[]).find((page) => page === pathname);
    return getPathname({ locale, href: href ?? "/" });
}
