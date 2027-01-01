"use client";

import { PauseIcon, PlayIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useMotion } from "./motion";

/** Pauses or plays every animation of the page. Place it beside a moving drawing. */
export function PauseButton() {
    const t = useTranslations("Motion");
    const { paused, toggle } = useMotion();
    const Icon = paused ? PlayIcon : PauseIcon;
    return (
        <Button variant="ghost" className="h-auto min-h-11 gap-2 px-2 font-semibold noscript:invisible" onClick={toggle}>
            <Icon aria-hidden />
            {paused ? t("play") : t("pause")}
        </Button>
    );
}
