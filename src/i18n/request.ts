import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import { TIME_ZONE, locales } from "./config";

// The language comes from the address (src/i18n/routing.ts), so every page can be prerendered in each one.
export default getRequestConfig(async ({ locale: requested }) => {
    const locale = requested ?? (await rootParams.locale());
    if (!hasLocale(locales, locale)) notFound();

    return {
        locale,
        timeZone: TIME_ZONE,
        messages: (await import(`../../messages/${locale}.json`)).default,
    };
});
