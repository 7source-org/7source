import type { Page } from "@playwright/test";
import { expect, test } from "../setup/test";

async function observeTransitions(page: Page) {
    const events = await page.evaluateHandle(() => {
        const snapshots: Record<string, string> = {};
        document.addEventListener("animationstart", (event) => {
            if (event.pseudoElement.startsWith("::view-transition")) {
                snapshots[event.pseudoElement] = getComputedStyle(document.documentElement, event.pseudoElement).animationDuration;
            }
        });
        return snapshots;
    });
    return async () => {
        await page.evaluate(async () => {
            await new Promise(requestAnimationFrame);
            await document.activeViewTransition?.finished;
        });
        return events.jsonValue();
    };
}

const openAbout = (page: Page) => page.getByRole("banner").getByRole("link", { name: "Sobre" }).press("Enter");

test("a page fades into the next one, which opens at its top", async ({ page }) => {
    await page.goto("/pt");
    const events = await observeTransitions(page);
    await openAbout(page);
    await expect(page).toHaveURL("/pt/sobre");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Da igreja, para a igreja");
    expect(await events()).toEqual({ "::view-transition-old(page)": "0.12s", "::view-transition-new(page)": "0.2s" });
    expect(await page.evaluate(() => scrollY)).toBe(0);
});

for (const mode of ["reduced motion", "paused animations", "no browser support"]) {
    test(`navigation works without animation with ${mode}`, async ({ page }) => {
        if (mode === "reduced motion") await page.emulateMedia({ reducedMotion: "reduce" });
        if (mode === "no browser support")
            await page.addInitScript(() => {
                Reflect.deleteProperty(Document.prototype, "startViewTransition");
            });
        await page.goto("/pt");
        if (mode === "paused animations") await page.getByRole("button", { name: "Pausar animações" }).click();
        const events = await observeTransitions(page);
        await openAbout(page);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Da igreja, para a igreja");
        expect(await events()).toEqual({});
    });
}

test("the theme and the phone menu leave page content in place", async ({ page }) => {
    await page.goto("/pt");
    const events = await observeTransitions(page);
    const toggle = page.getByRole("button", { name: /Alternar entre tema/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    expect(await events()).toEqual({});
});
