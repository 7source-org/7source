import { buttonVariants } from "@/components/ui/button";

/** A link that looks like a button. The label wraps inside it when visitors enlarge text. */
export const actionLink = (variant: "default" | "outline" = "default") =>
    buttonVariants({
        variant,
        className: [
            "h-auto min-h-13 max-w-full rounded-[0.75rem] px-6 py-3 text-center text-[1.0625rem] font-bold whitespace-normal",
            variant === "default" && "hover:bg-primary-hover",
        ],
    });

/** A link inside a text. */
export const textLink = "text-link underline underline-offset-3 hover:decoration-2";
