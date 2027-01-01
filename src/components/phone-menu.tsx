"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { PageLinks } from "./page-links";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";

export function PhoneMenu() {
    const t = useTranslations("Header");
    const [open, setOpen] = useState(false);
    const Icon = open ? XIcon : MenuIcon;
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        className="-mr-[11px] size-11 lg:hidden"
                        aria-label={open ? t("closeMenu") : t("menu")}
                    />
                }>
                <Icon aria-hidden className="size-5.5" />
            </PopoverTrigger>
            <PopoverContent
                align="end"
                alignOffset={11}
                sideOffset={8}
                aria-label={t("menu")}
                className="w-[calc(100vw-40px)] gap-0 divide-y rounded-lg bg-surface-raised px-5 py-2 shadow-lg lg:hidden">
                <PageLinks
                    onNavigate={() => setOpen(false)}
                    className="py-3.5 text-[1.0625rem] font-[650] text-ink underline-offset-4 hover:text-link aria-[current=page]:text-link aria-[current=page]:underline"
                />
            </PopoverContent>
        </Popover>
    );
}
