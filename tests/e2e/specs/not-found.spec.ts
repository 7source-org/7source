import type { Page } from "@playwright/test";
import { expect, test } from "../setup/test";

const number = (page: Page) => page.getByRole("img", { name: "O número 404, desenhado com pixels que ondulam." });
const pause = (page: Page) => page.getByRole("button", { name: "Pausar animações" });
const play = (page: Page) => page.getByRole("button", { name: "Ativar animações" });

const picture = (page: Page) => number(page).evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());

/** Watches the drawing for a whole wave: how many pictures it showed, and whether any touched the top or bottom edge. */
const watch = (page: Page) =>
    number(page).evaluate(async (canvas: HTMLCanvasElement) => {
        const context = canvas.getContext("2d")!;
        const painted = (row: number) => context.getImageData(0, row, canvas.width, 1).data.some(Boolean);
        const seen = new Set<string>();
        let cut = false;
        const end = performance.now() + 2800;
        while (performance.now() < end) {
            seen.add(canvas.toDataURL());
            cut ||= painted(0) || painted(canvas.height - 1);
            await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return { pictures: seen.size, cut };
    });

test("a wave runs through the 404 without cutting it, and pausing leaves the whole number", async ({ page, browser }) => {
    const calm = await browser.newPage({ reducedMotion: "reduce", viewport: page.viewportSize() });
    await calm.goto(new URL("/pt/unknown-page", test.info().project.use.baseURL).href);
    await expect(play(calm)).toBeVisible();
    const whole = await picture(calm);
    await calm.close();

    await page.goto("/pt/unknown-page");
    await expect.poll(() => picture(page)).not.toBe(whole);
    const moving = await watch(page);
    expect(moving.pictures).toBeGreaterThan(5);
    expect(moving.cut).toBe(false);

    await pause(page).click();
    await expect.poll(() => picture(page)).toBe(whole);
    expect((await watch(page)).pictures).toBe(1);
});

test("reduced motion starts with the 404 still, and the button plays the wave", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/pt/unknown-page");
    await expect(play(page)).toBeVisible();
    expect(await watch(page)).toEqual({ pictures: 1, cut: false });
    await play(page).press("Enter");
    await expect.poll(async () => (await watch(page)).pictures).toBeGreaterThan(5);
});
