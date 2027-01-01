import Image from "next/image";
import { cn } from "@/lib/utils";

type ThemeLogoProps = {
    /** The name people hear. */
    label: string;
    /** File of `public/brand/` without its extension. */
    file: string;
    /** The version of the file for the dark theme. Without it, `file` is in both. */
    darkFile?: string;
    width: number;
    height: number;
    className?: string;
};

/** A logo in the version drawn for the current theme. Size it by height (`h-8`). */
export function ThemeLogo({ label, file, darkFile, width, height, className }: ThemeLogoProps) {
    const size = { width, height };
    return (
        <span role="img" aria-label={label} className={className}>
            <Image {...size} alt="" src={`/brand/${file}.svg`} className={cn("h-full w-auto", darkFile && "dark:hidden")} />
            {darkFile && <Image {...size} alt="" src={`/brand/${darkFile}.svg`} className="hidden h-full w-auto dark:block" />}
        </span>
    );
}

type Props = {
    className?: string;
    /** The white version, for navy sections. */
    onDeep?: boolean;
};

/** The 7Source wordmark of the brand kit. Size it by height (`h-8`). */
export function Logo({ className, onDeep = false }: Props) {
    return (
        <ThemeLogo
            label="7Source"
            file={onDeep ? "7source-horizontal-white" : "7source-horizontal-color"}
            darkFile={onDeep ? undefined : "7source-horizontal-dark"}
            width={1229}
            height={256}
            className={cn("inline-block h-8", className)}
        />
    );
}
