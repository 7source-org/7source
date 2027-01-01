import Image from "next/image";
import { cn } from "@/lib/utils";

const SIZE = { width: 1229, height: 256 };

type Props = {
    className?: string;
    /** The white version, for navy sections. */
    onDeep?: boolean;
};

/** The 7Source wordmark of the brand kit, in the version drawn for the current theme. Size it by height (`h-8`). */
export function Logo({ className, onDeep = false }: Props) {
    return (
        <span role="img" aria-label="7Source" className={cn("inline-block h-8", className)}>
            {onDeep ? (
                <Image src="/brand/7source-horizontal-white.svg" alt="" {...SIZE} className="h-full w-auto" />
            ) : (
                <>
                    <Image src="/brand/7source-horizontal-color.svg" alt="" {...SIZE} className="h-full w-auto dark:hidden" />
                    <Image src="/brand/7source-horizontal-dark.svg" alt="" {...SIZE} className="hidden h-full w-auto dark:block" />
                </>
            )}
        </span>
    );
}
