"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePlaying, useSteps, type Clock } from "@/components/motion/motion";
import { cn } from "@/lib/utils";
import { drawingSize, readDrawing, type Board, type Figure } from "./figures";
import { PixelCanvas } from "./pixel-canvas";

const GROWTH: readonly Figure[] = ["seed", "sprout", "tree"];
const GROWTH_CLOCK: Clock = { times: [0, 2800, 5600], duration: 10400 };

type Props = {
    /** A figure, or a wide board. With a scene, it is the finished drawing. */
    drawing: Figure | Board;
    /** Cells on each side of a figure. More cells show more detail. A wide board has its own size. */
    size?: number;
    /** What the drawing shows, for people who cannot see it. Without it the drawing is hidden from screen readers. */
    label?: string;
    /** `grow` goes from seed to sprout to tree; `wave` runs a wave through the drawing. */
    scene?: "grow" | "wave";
    className?: string;
};

/** A pixel drawing that fills the width it is given and keeps its space before it is painted. */
export function PixelDrawing({ drawing, size, label, scene, className }: Props) {
    const ref = useRef<HTMLCanvasElement>(null);
    const canvas = useRef<PixelCanvas>(null);
    const step = useSteps(ref, scene === "grow" ? GROWTH_CLOCK : null);
    const waving = usePlaying(ref, scene === "wave");
    const still = step === null;
    const shown = still ? drawing : GROWTH[step];
    const { columns, rows } = useMemo(() => drawingSize(drawing, size), [drawing, size]);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        const current = new PixelCanvas(element);
        canvas.current = current;
        const refresh = () => current.refresh();
        const resize = new ResizeObserver(refresh);
        resize.observe(element);
        // The theme is a class on the document, written after this component's effects run.
        const theme = new MutationObserver(refresh);
        theme.observe(document.documentElement, { attributeFilter: ["class"] });
        // The density also changes without a resize, as in a browser zoom. Each query only notices the next change.
        const density = new AbortController();
        const watchDensity = () => {
            const query = matchMedia(`(resolution: ${devicePixelRatio}dppx)`);
            query.addEventListener("change", () => (refresh(), watchDensity()), { once: true, signal: density.signal });
        };
        watchDensity();
        return () => {
            density.abort();
            resize.disconnect();
            theme.disconnect();
            current.dispose();
            canvas.current = null;
        };
    }, []);

    useEffect(() => canvas.current?.show(readDrawing(shown, size), !still), [shown, size, still]);
    useEffect(() => canvas.current?.wave(waving), [waving]);

    return (
        <canvas
            ref={ref}
            {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
            style={{ aspectRatio: `${columns} / ${rows}` }}
            className={cn("block w-full", className)}
        />
    );
}
