import type { Page } from "@playwright/test";
import { expect, test } from "../setup/test";
import { expectAccessible } from "../setup/axe";
import { languages, routes } from "../setup/pages";

async function expectAccessiblePage(page: Page, path: string, key: string) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(key === "NotFound" ? 404 : 200);
    const toggle = page.getByRole("switch");
    if (key === "Privacy") await expect(toggle).toBeChecked();
    await expectAccessible(page, { label: path, colorSchemes: ["light", "dark"] });
    if (key === "Privacy") {
        await toggle.press("Space");
        await expect(toggle).not.toBeChecked();
        await expectAccessible(page, { label: "Measurement off", colorSchemes: ["light", "dark"] });
    }
}

const pages = [...routes, ["NotFound", ["/unknown-page", "/en/unknown-page", "/es/unknown-page"]]] as const;

for (const [key, paths] of pages) {
    for (const [index, [, locale, messages]] of languages.entries()) {
        const path = paths[index] || "/";

        test(`${path} meets WCAG 2.2 AA in light and dark`, async ({ page }) => {
            await expectAccessiblePage(page, path, key);
        });

        test(`${path} on phones with the menu closed and open`, async ({ page }) => {
            await page.setViewportSize({ width: 390, height: 844 });
            await page.emulateMedia({ reducedMotion: "reduce" });
            await expectAccessiblePage(page, path, key);
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            await page.getByRole("button", { name: messages.Header.menu, exact: true }).click();
            await expect(page.getByRole("dialog")).toBeVisible();
            await expectAccessible(page, { label: "Menu", colorSchemes: ["light", "dark"] });
        });

        test(`${path} reflows at 320px and with double-size text on phones`, async ({ page }) => {
            await page.emulateMedia({ reducedMotion: "reduce" });
            await page.goto(path);
            await page.evaluate(() => document.fonts.ready);
            await page.keyboard.press("Tab");
            await expect(page.getByRole("link", { name: messages.Header.skip })).toBeFocused();
            await page.keyboard.press("Enter");
            await expect(page.getByRole("main")).toBeFocused();
            for (const width of [320, 390]) {
                await page.setViewportSize({ width, height: 844 });
                if (width === 390)
                    await page.evaluate(() => {
                        document.documentElement.style.fontSize = "200%";
                    });
                expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
                for (const link of await page.getByRole("main").getByRole("link").all()) {
                    const bounds = await link.evaluate((element) => {
                        const { left, right } = element.getBoundingClientRect();
                        return { left, right };
                    });
                    expect(bounds.left).toBeGreaterThanOrEqual(0);
                    expect(bounds.right).toBeLessThanOrEqual(width);
                }
            }
        });
    }
}

for (const width of [320, 390]) {
    test(`language options fit and work at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/");
        if (width === 390) {
            await page.evaluate(() => {
                document.documentElement.style.fontSize = "200%";
            });
        }
        await page.getByRole("button", { name: "Alterar idioma" }).press("Enter");
        const options = page.getByRole("menuitemradio");
        await expect(options).toHaveCount(3);
        await expect(page.getByRole("menuitemradio", { name: "Português (Brasil)" })).toBeChecked();
        await page.keyboard.press("Home");
        for (const option of await options.all()) {
            await expect(option).toBeFocused();
            await expect(option).toBeInViewport({ ratio: 1 });
            await page.keyboard.press("ArrowDown");
        }
        await page.keyboard.press("Home");
        await expect(page.getByRole("menuitemradio", { name: "English" })).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL("/en");
    });
}
