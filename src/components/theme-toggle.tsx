"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { Button } from "./ui/button";

const subscribe = () => () => {};

export function ThemeToggle({ label }: { label: string }) {
    const { resolvedTheme, setTheme } = useTheme();
    // The server cannot read the saved theme. CSS shows the right icon even before hydration.
    const dark = useSyncExternalStore(
        subscribe,
        () => resolvedTheme === "dark",
        () => undefined,
    );
    return (
        <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={label}
            aria-pressed={dark}
            onClick={() => setTheme(dark ? "light" : "dark")}>
            <MoonIcon aria-hidden className="size-5 dark:hidden" />
            <SunIcon aria-hidden className="hidden size-5 dark:block" />
        </Button>
    );
}
