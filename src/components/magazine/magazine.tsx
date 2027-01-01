"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSteps, type Clock } from "@/components/motion/motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** One step for each page, then one for each word circled on the last page. */
const CLOCK: Clock = { times: [0, 3200, 6600, 7600, 8400, 9200, 10000], duration: 12600 };

type Box = { x: number; y: number; width: number; height: number };

type Props = {
    /** Size of a page, in the units of `found`. */
    size: { width: number; height: number };
    pages: { src: string; alt: string; button: string }[];
    /** Where the words found on the last page are. */
    found: Box[];
    /** Names the group of buttons. */
    label: string;
};

/** A magazine that turns its pages and circles words of the last one. A page chosen by its button stays open. */
export function Magazine({ size, pages, found, label }: Props) {
    const ref = useRef<HTMLDivElement>(null);
    const [chosen, setChosen] = useState<number | null>(null);
    const step = useSteps(ref, chosen === null ? CLOCK : null);
    const last = pages.length - 1;
    const open = chosen ?? Math.min(step ?? 0, last);
    const circled = step === null ? found.length : step - last;

    return (
        <>
            <div
                ref={ref}
                className="relative mx-auto max-w-117.5 rounded-sm shadow-[var(--shadow-lg),8px_8px_0_-2px_var(--paper-edge),9px_9px_0_-2px_var(--paper-line)] perspective-[2200px]"
                style={{ aspectRatio: `${size.width} / ${size.height}` }}>
                {pages.map(({ src, alt }, index) => (
                    <div
                        key={src}
                        aria-hidden={index !== open}
                        className={cn(
                            "absolute inset-0 origin-left overflow-hidden rounded-sm border border-(--paper-edge) bg-brand-white [transition:transform_.9s_cubic-bezier(.4,0,.2,1),opacity_.25s_.6s]",
                            index < open && "pointer-events-none transform-[rotateY(-105deg)] opacity-0",
                        )}
                        style={{ zIndex: pages.length - index }}>
                        <Image src={src} alt={alt} fill sizes="(min-width: 510px) 470px, calc(100vw - 40px)" />
                        {index === last && (
                            <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden className="absolute inset-0 size-full">
                                {found.map((box, word) => (
                                    <rect
                                        key={word}
                                        {...box}
                                        rx={box.height / 2}
                                        strokeWidth={3.5}
                                        className={cn(
                                            "fill-(--px15)/15 stroke-(--px15) transition-opacity duration-500",
                                            word >= circled && "opacity-0",
                                        )}
                                    />
                                ))}
                            </svg>
                        )}
                    </div>
                ))}
            </div>
            <div role="group" aria-label={label} className="mt-6.5 flex flex-wrap justify-center gap-1.5 noscript:invisible">
                {pages.map(({ src, button }, index) => (
                    <Button
                        key={src}
                        variant="ghost"
                        aria-pressed={index === open}
                        onClick={() => setChosen(index)}
                        className="h-auto min-h-11 rounded-full px-4 text-[0.9375rem] font-[650] text-ink-muted aria-pressed:bg-accent-soft aria-pressed:text-accent-ink">
                        {button}
                    </Button>
                ))}
            </div>
        </>
    );
}
