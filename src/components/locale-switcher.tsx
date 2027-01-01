"use client";

import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Locale, localeNames, locales } from "@/i18n/config";
import { languageAddress } from "@/i18n/language-address";
import { usePathname } from "@/i18n/navigation";

export function LocaleSwitcher() {
    const t = useTranslations("Header");
    const locale = useLocale();
    const pathname = usePathname();
    const code = locale.slice(0, 2).toUpperCase();
    function switchLanguage(value: Locale) {
        // router.replace with an explicit locale forces a prefix even for Portuguese.
        window.location.replace(languageAddress(value, pathname));
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-11 text-[0.9375rem] font-bold" />}>
                {code} <span className="sr-only">{t("language")}</span>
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
