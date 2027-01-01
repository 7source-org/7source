import { languages, routes } from "../setup/pages";
import { expect, test } from "../setup/test";
import pt from "../../../messages/pt-BR.json";
import en from "../../../messages/en.json";

const missing = [
    ["/pt/apito", "/pt/materiais/desconhecido", "/antigo.html"],
    ["/en/missing", "/en/materials/unknown", "/en/old.html"],
    ["/es/missing", "/es/materiales/desconocido", "/es/antiguo.html"],
];

for (const [key, paths] of routes) {
    for (const [index, [, locale, messages]] of languages.entries()) {
        const path = paths[index];

        test(`${path} opens in ${locale}, without cookies or sideways scrolling`, async ({ page }) => {
            const response = await page.goto(path);
            expect(response?.status()).toBe(200);
            expect(await page.context().cookies()).toEqual([]);
            await expect(page).toHaveURL(path);
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            await expect(page.getByRole("heading", { level: 1 })).toHaveText(messages[key].heading);
            for (const width of [390, 768, 1024, 1280]) {
                await page.setViewportSize({ width, height: 800 });
                expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
            }
        });

        test(`changing language on ${path} keeps the page`, async ({ page }) => {
            await page.goto(path);
            const other = index === 1 ? 2 : 1;
            await page.getByRole("button", { name: messages.Header.language }).click();
            await page.getByRole("menuitemradio", { name: other === 2 ? /Español/ : "English" }).click();
            await expect(page).toHaveURL(paths[other]);
        });
    }
}

for (const [index, [, locale, { Header, Footer, NotFound }]] of languages.entries()) {
    const home = ["/pt", "/en", "/es"][index];

    test(`missing addresses in ${locale} stay out of search and lead back`, async ({ page }) => {
        for (const address of missing[index]) {
            const response = await page.goto(address);
            expect(response?.status(), address).toBe(404);
            await expect(page.locator("html")).toHaveAttribute("lang", locale);
            await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
            await expect(page.locator('link[rel="canonical"], link[hreflang]')).toHaveCount(0);
            await expect(page).toHaveTitle(NotFound.title);
            await expect(page.getByRole("heading", { level: 1 })).toHaveText(NotFound.heading);
            await expect(page.getByRole("navigation", { name: Header.navigation })).toBeVisible();
            await expect(page.getByRole("navigation", { name: Footer.navigation })).toBeVisible();
        }
        const main = page.getByRole("main");
        await main.getByRole("link", { name: NotFound.tools }).click();
        await expect(page).toHaveURL(home + "#advenia");
        await page.goto(missing[index][0]);
        await main.getByRole("link", { name: NotFound.home }).click();
        await expect(page).toHaveURL(home);
        await page.goto(missing[index][0]);
        await page.getByRole("button", { name: Header.language }).click();
        await page.getByRole("menuitemradio", { name: index === 1 ? /Español/ : "English" }).click();
        await expect(page).toHaveURL(index === 1 ? "/es" : "/en");
    });
}

test("a missing file is not found", async ({ request }) => {
    for (const file of ["/brand/missing.png", "/missing.png"]) expect((await request.get(file)).status(), file).toBe(404);
});

for (const [browser, address] of [
    ["pt-PT", "/pt"],
    ["es-MX", "/es"],
    ["en-GB", "/en"],
    ["fr-FR", "/en"],
]) {
    test.describe(`browser in ${browser}`, () => {
        test.use({ locale: browser });

        test(`/ opens ${address}, and a direct address keeps its language`, async ({ page }) => {
            await page.goto("/?from=card#advenia");
            await expect(page).toHaveURL(address + "?from=card#advenia");
            for (const direct of ["/pt", "/en", "/es"]) {
                await page.goto(direct);
                await expect(page).toHaveURL(direct);
            }
            expect(await page.context().cookies()).toEqual([]);
        });
    });
}

test("a request that states no language gets Portuguese, and no cache keeps the answer", async ({ baseURL }) => {
    const response = await fetch(new URL("/", baseURL), { redirect: "manual", headers: { "accept-language": "" } });
    expect(response.status).toBe(307);
    expect(new URL(response.headers.get("location")!, baseURL).pathname).toBe("/pt");
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("vary")).toMatch(/accept-language/i);
});

test("/ remembers the language chosen in the menu, also with the keyboard", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL("/pt");
    await page.getByRole("button", { name: pt.Header.language }).press("Enter");
    await page.keyboard.press("Home");
    await expect(page.getByRole("menuitemradio", { name: "English" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/en");
    await page.goto("/");
    await expect(page).toHaveURL("/en");
    await page.getByRole("button", { name: en.Header.language }).click();
    await page.getByRole("menuitemradio", { name: "Português (Brasil)" }).click();
    await expect(page).toHaveURL("/pt");
    await page.goto("/");
    await expect(page).toHaveURL("/pt");
});

test("localized routing leaves the site's public assets available", async ({ request }) => {
    for (const asset of [
        "/brand/7source-horizontal-color.svg",
        "/brand/sharing.png",
        "/icon.svg",
        "/apple-icon.png",
        "/site.webmanifest",
        "/favicon.ico",
        "/icon-192.png",
    ]) {
        const response = await request.get(asset, { maxRedirects: 0 });
        expect(response.status(), asset).toBe(200);
    }
});
