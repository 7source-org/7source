"use client";

import { LanguagesIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LANGUAGE_COOKIE, type Locale, localeNames, locales } from "@/i18n/config";
import { languageAddress } from "@/i18n/language-address";
import { usePathname } from "@/i18n/navigation";

export function LocaleSwitcher() {
    const t = useTranslations("Header");
    const locale = useLocale();
    const pathname = usePathname();
    function switchLanguage(value: Locale) {
        document.cookie = `${LANGUAGE_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
        window.location.replace(languageAddress(value, pathname));
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-11" aria-label={t("language")} />}>
                <LanguagesIcon aria-hidden className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 max-w-(--available-width)">
                <DropdownMenuRadioGroup value={locale} onValueChange={switchLanguage}>
                    {locales.map((option) => (
                        <DropdownMenuRadioItem key={option} value={option} lang={option}>
                            {localeNames[option]}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
