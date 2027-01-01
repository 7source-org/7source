import type { LucideIcon } from "lucide-react";

/** The icon of an item in a list, on a square of the primary color. */
export function IconTile({ icon: Icon }: { icon: LucideIcon }) {
    return (
        <span className="grid size-13 shrink-0 place-items-center rounded-[0.875rem] bg-primary text-on-primary">
            <Icon aria-hidden className="size-5.5" />
        </span>
    );
}
