import type { Cell, Drawing } from "./figures";

const MORPH_MS = 1300;
const TONES = Array.from({ length: 17 }, (_, tone) => tone);

/** A pixel on its way from one drawing to the next. `delay` spreads the departures. */
type Pixel = { from: Cell; to: Cell; delay: number };

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** Paints one drawing on a canvas, in its `--px` colors, and moves its pixels to the next one. */
export class PixelCanvas {
    private readonly context: CanvasRenderingContext2D | null;
    private drawing: Drawing = { columns: 1, rows: 1, cells: [] };
    private pixels: Pixel[] = [];
    private colors: string[] = [];
    /** The scheduled animation frame, or 0 while nothing moves. */
    private frame = 0;
    private waving = false;

    constructor(private readonly canvas: HTMLCanvasElement) {
        this.context = canvas.getContext("2d");
        this.readColors();
    }

    /** Shows a drawing. With `animate`, the pixels already on screen travel to their new places. */
    show(drawing: Drawing, animate: boolean) {
        cancelAnimationFrame(this.frame);
        const previous = this.drawing.cells;
        this.drawing = drawing;
        if (!animate || !previous.length) return this.settle();

        const { cells } = drawing;
        const count = Math.max(cells.length, previous.length);
        this.pixels = Array.from({ length: count }, (_, index) => {
            const to = cells[Math.floor((index * cells.length) / count)];
            const from = previous[Math.floor((index * previous.length) / count)];
            return { from, to, delay: (((to.x * 7 + to.y * 13) % 17) / 17) * 0.45 };
        });
        const start = performance.now();
        const step = (now: number) => {
            const progress = clamp((now - start) / MORPH_MS);
            if (progress === 1) return this.settle();
            this.paint(progress);
            this.frame = requestAnimationFrame(step);
        };
        this.frame = requestAnimationFrame(step);
    }

    /** Runs a wave through the drawing without breaking it. Its crest takes the tones of the leaves. */
    wave(on: boolean) {
        if (on === this.waving) return;
        this.waving = on;
        cancelAnimationFrame(this.frame);
        if (!on) return this.settle();
        const step = (now: number) => {
            this.paint(1, now / 1000);
            this.frame = requestAnimationFrame(step);
        };
        this.frame = requestAnimationFrame(step);
    }

    /** Paints again after the size, the pixel density or the theme changes. An animation does it in its next frame. */
    refresh() {
        this.readColors();
        if (!this.frame) this.paint(1);
    }

    dispose() {
        cancelAnimationFrame(this.frame);
    }

    private settle() {
        this.frame = 0;
        this.pixels = this.drawing.cells.map((cell) => ({ from: cell, to: cell, delay: 0 }));
        this.paint(1);
    }

    private readColors() {
        const style = getComputedStyle(this.canvas);
        this.colors = TONES.map((tone) => style.getPropertyValue(`--px${tone}`).trim());
    }

    private paint(progress: number, waveTime?: number) {
        const { canvas, context } = this;
        const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
        if (!context || !width) return;
        const height = Math.round((width * this.drawing.rows) / this.drawing.columns);
        if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
        context.clearRect(0, 0, width, height);

        const unit = width / this.drawing.columns;
        for (const { from, to, delay } of this.pixels) {
            const t = ease(clamp((progress - delay) / 0.55));
            const x = from.x + (to.x - from.x) * t;
            let y = from.y + (to.y - from.y) * t - Math.sin(t * Math.PI) * 1.4;
            let { tone } = t < 0.5 ? from : to;
            if (waveTime !== undefined) {
                const crest = Math.sin(waveTime * 2.4 - x * 0.105);
                y -= crest * 2.4;
                if (crest > 0.8 && tone <= 4) tone += 4;
            }
            context.fillStyle = this.colors[tone];
            context.beginPath();
            context.roundRect((x + 0.07) * unit, (y + 0.07) * unit, unit * 0.86, unit * 0.86, unit * 0.2);
            context.fill();
        }
    }
}
