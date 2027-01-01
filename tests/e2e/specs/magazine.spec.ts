import { expect, test } from "../setup/test";
import { languages } from "../setup/pages";

for (const [path, locale, { PuzzleShaper }] of languages) {
    const { magazine } = PuzzleShaper;

    test(`the keyboard opens each page of the magazine in ${locale}`, async ({ page }) => {
        await page.goto(path || "/");
        const buttons = page.getByRole("group", { name: magazine.pages });
        for (const { button, alt } of [magazine.wordSearch, magazine.cover, magazine.crossword]) {
            await buttons.getByRole("button", { name: button }).press("Enter");
            await expect(buttons.getByRole("button", { pressed: true })).toHaveText(button);
            const picture = page.getByRole("figure").getByRole("img", { name: alt });
            await expect(picture).toBeInViewport();
            await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(0);
            await expect(page.getByRole("figure").filter({ has: buttons }).getByRole("img")).toHaveCount(1);
        }
    });
}

test("the magazine turns its pages by itself until a page is chosen", async ({ page }) => {
    await page.goto("/");
    const buttons = page.getByRole("group", { name: "Páginas da revista" });
    const open = buttons.getByRole("button", { pressed: true });
    await buttons.scrollIntoViewIfNeeded();
    await expect(open).toHaveText("Cruzada");
    await expect(open).toHaveText("Caça-palavras");
    await buttons.getByRole("button", { name: "Capa" }).click();
    await expect(open).toHaveText("Capa");
});
