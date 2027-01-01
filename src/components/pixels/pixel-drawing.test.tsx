import { act, render } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { MotionProvider } from "@/components/motion/motion";
import messages from "../../../messages/en.json";
import { PixelDrawing } from "./pixel-drawing";

/** What each call to paint drew: the position of its first pixel. */
let paintings: number[];
let resize: () => void;
let show: () => void;
let changeDensity: () => void;

beforeEach(() => {
    paintings = [];
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, "clientWidth", "get").mockReturnValue(300);
    let first = false;
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
        clearRect: () => (first = true),
        beginPath: () => {},
        roundRect: (x: number, y: number) => {
            if (first) paintings.push(x + y);
            first = false;
        },
        fill: () => {},
    } as unknown as RenderingContext);
    vi.stubGlobal("matchMedia", (query: string) => {
        const list = new EventTarget();
        if (query.includes("resolution"))
            changeDensity = () => {
                vi.stubGlobal("devicePixelRatio", devicePixelRatio + 0.5);
                list.dispatchEvent(new Event("change"));
            };
        return Object.assign(list, { matches: false });
    });
    vi.stubGlobal(
        "ResizeObserver",
        class {
            constructor(callback: () => void) {
                resize = callback;
            }
            observe() {}
            disconnect() {}
        },
    );
    vi.stubGlobal(
        "IntersectionObserver",
        class {
            constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
                show = () => act(() => callback([{ isIntersecting: true }]));
            }
            observe() {}
            disconnect() {}
        },
    );
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const draw = (scene?: "grow" | "wave") =>
    render(
        <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
            <MotionProvider>
                <PixelDrawing drawing="tree" size={30} scene={scene} />
            </MotionProvider>
        </NextIntlClientProvider>,
    );

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

it.each(["grow", "wave"] as const)("a resize during the scene %s leaves the painting to its next frame", (scene) => {
    draw(scene);
    show();
    wait(scene === "grow" ? 3200 : 500);
    const painted = paintings.length;
    resize();
    expect(paintings).toHaveLength(painted);
    wait(50);
    expect(paintings.length).toBeGreaterThan(painted);
});

it("a resize after the pixels arrive paints again", () => {
    draw("grow");
    show();
    wait(0);
    wait(2000);
    const painted = paintings.length;
    resize();
    expect(paintings).toHaveLength(painted + 1);
});

it("a still drawing is painted again, in its new resolution, each time the pixel density changes", () => {
    const { container, unmount } = draw();
    const canvas = container.querySelector("canvas")!;
    resize();
    expect(canvas.width).toBe(300);
    changeDensity();
    expect(canvas.width).toBe(450);
    changeDensity();
    expect(canvas.width).toBe(600);
    const painted = paintings.length;
    unmount();
    changeDensity();
    expect(paintings).toHaveLength(painted);
});
