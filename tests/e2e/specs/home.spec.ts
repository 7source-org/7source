import type { Page } from "@playwright/test";
import { expect, test } from "../setup/test";

const tree = (page: Page) => page.getByRole("img", { name: "Uma semente feita de pixels brota e vira uma árvore." });
const pause = (page: Page) => page.getByRole("button", { name: "Pausar animações" });
const play = (page: Page) => page.getByRole("button", { name: "Ativar animações" });

/** What the drawing shows now. */
const picture = (page: Page) => tree(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** The distinct pictures shown during two seconds, longer than the change from one figure to the next. */
const pictures = (page: Page) =>
    tree(page).evaluate(async (canvas: HTMLCanvasElement) => {
        const seen = new Set<string>();
        const end = performance.now() + 2000;
        while (performance.now() < end) {
            seen.add(canvas.toDataURL());
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return seen.size;
    });

test("the seed grows into a tree until the visitor pauses it, and the choice is not kept", async ({ page, browser }) => {
    const calm = await browser.newPage({ reducedMotion: "reduce", viewport: page.viewportSize() });
    await calm.goto(new URL("/", test.info().project.use.baseURL).href);
    await expect(play(calm)).toBeVisible();
    const finished = await picture(calm);
    await calm.close();

    await page.goto("/");
    await expect.poll(() => picture(page)).not.toBe(finished);
    await pause(page).click();
    await expect.poll(() => picture(page)).toBe(finished);
    expect(await pictures(page)).toBe(1);

    await play(page).press("Enter");
    await expect.poll(() => picture(page)).not.toBe(finished);
    await pause(page).click();
    await page.reload();
    await expect(pause(page)).toBeVisible();
});

test("reduced motion shows the finished tree, and the button still plays it", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(play(page)).toBeVisible();
    expect(await pictures(page)).toBe(1);
    await play(page).click();
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
});

test("the drawing stops off screen", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
    await page.getByRole("contentinfo").scrollIntoViewIfNeeded();
    await expect(tree(page)).not.toBeInViewport();
    // A change already under way ends first. The next one would come within five seconds.
    await expect.poll(() => pictures(page)).toBe(1);
    expect([await pictures(page), await pictures(page)]).toEqual([1, 1]);
});

test("the drawing follows the theme and the width of the screen", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
    await page.goto("/");
    await expect(play(page)).toBeVisible();
    const light = await picture(page);
    await page.emulateMedia({ colorScheme: "dark" });
    await expect.poll(() => picture(page)).not.toBe(light);
    await page.emulateMedia({ colorScheme: "light" });
    await expect.poll(() => picture(page)).toBe(light);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => tree(page).evaluate((canvas: HTMLCanvasElement) => canvas.width - canvas.clientWidth)).toBe(0);
});

test("the opening moves nothing while it loads", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => pictures(page)).toBeGreaterThan(1);
    const shift = await page.evaluate(
        () =>
            new Promise<number>((resolve) => {
                new PerformanceObserver((list) =>
                    resolve(list.getEntries().reduce((sum, entry) => sum + (entry as PerformanceEntry & { value: number }).value, 0)),
                ).observe({ type: "layout-shift", buffered: true });
                setTimeout(() => resolve(0), 500);
            }),
    );
    expect(shift).toBe(0);
});

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the opening keeps its texts, its links and the space of the drawing", async ({ page }) => {
        await page.goto("/");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByRole("main").getByRole("link", { name: "Conheça o Advenia" })).toBeVisible();
        await expect(pause(page)).toBeHidden();
        const space = await tree(page).boundingBox();
        expect(space?.height).toBeGreaterThan(300);
        expect(space?.height).toBeCloseTo(space?.width ?? 0);
    });
});
