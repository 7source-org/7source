import { expect, test } from "../setup/test";

for (const [address, status, target] of [
    ["/materiais/advenia", 308, "https://advenia.7source.org/pt"],
    ["/en/materials/advenia", 308, "https://advenia.7source.org/en"],
    ["/es/materiales/advenia", 308, "https://advenia.7source.org/es"],
    ["/materiais", 307, "/pt"],
    ["/en/materials", 307, "/en"],
    ["/es/materiales", 307, "/es"],
    ["/como-contribuir", 308, "/pt/sobre#contact"],
    ["/sobre", 308, "/pt/sobre"],
    ["/privacidade", 308, "/pt/privacidade"],
    ["/en/contribute", 308, "/en/about#contact"],
    ["/es/como-contribuir", 308, "/es/acerca-de#contact"],
] as const) {
    test(`${address} leads to ${target}`, async ({ request }) => {
        const response = await request.get(address, { maxRedirects: 0 });
        expect(response.status()).toBe(status);
        expect(response.headers().location).toBe(target);
    });
}

test("an old contribution address opens on the contact", async ({ page }) => {
    await page.goto("/es/como-contribuir");
    await expect(page).toHaveURL("/es/acerca-de#contact");
    await expect(page.getByRole("heading", { name: "Contacto" })).toBeInViewport({ ratio: 1 });
});
