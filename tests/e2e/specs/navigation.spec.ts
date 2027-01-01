import type { Locator, Page } from "@playwright/test";
import { languages, routes } from "../setup/pages";
import { expect, test } from "../setup/test";

const [, [, abouts], [, privacies]] = routes;

async function expectBelowHeader(page: Page, heading: Locator) {
    await expect(heading).toBeInViewport({ ratio: 1 });
    await expect
        .poll(async () => {
            const header = await page.getByRole("banner").boundingBox();
            return (await heading.boundingBox())!.y - header!.y - header!.height;
        })
        .toBeGreaterThanOrEqual(0);
}

for (const [index, [, locale, { Header, Footer, Advenia, Contact }]] of languages.entries()) {
    const home = ["/pt", "/en", "/es"][index];
    const about = abouts[index];

    for (const width of [1280, 390]) {
        test(`the menu reaches the tools, About and the contact in ${locale} at ${width}px`, async ({ page }) => {
            await page.setViewportSize({ width, height: 800 });
            const open = async (name: string) => {
                if (width === 1280) return page.getByRole("banner").getByRole("link", { name, exact: true }).press("Enter");
                await page.getByRole("button", { name: Header.menu, exact: true }).press("Enter");
                const menu = page.getByRole("dialog", { name: Header.menu });
                await menu.getByRole("link", { name, exact: true }).press("Enter");
                await expect(menu).toBeHidden();
            };
            await page.goto(privacies[index]);
            await open(Header.tools);
            await expect(page).toHaveURL(home + "#advenia");
            await expectBelowHeader(page, page.getByRole("heading", { name: Advenia.heading }));
            await open(Header.about);
            await expect(page).toHaveURL(about);
            await expect(page.getByRole("heading", { level: 1 })).toBeInViewport({ ratio: 1 });
            const contact = page.getByRole("heading", { name: Contact.heading });
            await open(Header.contact);
            await expect(page).toHaveURL(about + "#contact");
            await expectBelowHeader(page, contact);
            await page.evaluate(() => window.scrollTo(0, 0));
            await expect(contact).not.toBeInViewport();
            await open(Header.contact);
            await expectBelowHeader(page, contact);
            await expect(page.getByRole("main").getByRole("link", { name: "hello@7source.org" })).toHaveAttribute(
                "href",
                "mailto:hello@7source.org",
            );
        });
    }

    test(`the footer reaches every page in ${locale} and says who 7Source is`, async ({ page }) => {
        await page.goto(home);
        const footer = page.getByRole("contentinfo");
        for (const text of [Footer.verse, Footer.reference, Footer.ministry, "7Source · CNPJ 70.857.399/0001-07"])
            await expect(footer.getByText(text)).toBeVisible();
        await expect(footer.getByRole("link", { name: "hello@7source.org" })).toHaveAttribute("href", "mailto:hello@7source.org");
        for (const [name, address] of [
            [Footer.privacy, privacies[index]],
            [Header.contact, about + "#contact"],
            [Header.about, about],
            [Header.tools, home + "#advenia"],
        ]) {
            await footer.getByRole("link", { name, exact: true }).click();
            await expect(page).toHaveURL(address);
            if (name === Header.contact) await expectBelowHeader(page, page.getByRole("heading", { name: Contact.heading }));
        }
        await expectBelowHeader(page, page.getByRole("heading", { name: Advenia.heading }));
    });
}

test("the menu and the footer announce About as the current page", async ({ page }) => {
    await page.goto("/pt/sobre");
    for (const region of [page.getByRole("banner"), page.getByRole("contentinfo")])
        await expect(region.getByRole("link", { name: "Sobre", exact: true })).toHaveAttribute("aria-current", "page");
});

test("the skip link takes the first Tab and moves focus below the header", async ({ page }) => {
    await page.goto("/pt");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Ir para o conteúdo" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Enter");
    const main = page.getByRole("main");
    await expect(main).toBeFocused();
    const header = await page.getByRole("banner").boundingBox();
    expect((await main.boundingBox())?.y).toBeGreaterThanOrEqual((header?.y ?? 0) + (header?.height ?? 0));
});

test("the device controls the theme until a keyboard choice survives reload and navigation", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/pt");
    const theme = page.getByRole("button", { name: /Alternar entre tema/ });
    await expect(theme).toHaveAttribute("aria-pressed", "false");
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(theme).toHaveAttribute("aria-pressed", "true");
    await theme.press("Space");
    await expect(theme).toHaveAttribute("aria-pressed", "false");
    await page.reload();
    await expect(theme).toHaveAttribute("aria-pressed", "false");
    await page.goto("/pt/missing");
    await expect(theme).toHaveAttribute("aria-pressed", "false");
    await page.getByRole("banner").getByRole("link", { name: "7Source, página inicial" }).click();
    await expect(page).toHaveURL("/pt");
    await page.getByRole("button", { name: "Alterar idioma" }).click();
    await page.getByRole("menuitemradio", { name: "English" }).click();
    await expect(page).toHaveURL("/en");
    await expect(page.getByRole("button", { name: /Switch between/ })).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

test("the phone menu closes by Escape and by its own button, which keeps the focus", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/pt/sobre");
    const button = page.getByRole("banner").getByRole("button", { name: /menu/i });
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(button).toHaveAccessibleName("Menu");
    await button.press("Enter");
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Sobre" })).toHaveAttribute("aria-current", "page");
    await expect(menu.getByRole("link", { name: "Ferramentas" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(button).toBeFocused();
    await button.press("Space");
    await expect(button).toHaveAccessibleName("Fechar menu");
    await button.click();
    await expect(menu).toBeHidden();
    await expect(button).toHaveAccessibleName("Menu");
});
