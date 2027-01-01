import { languages, routes } from "../setup/pages";
import { expect, test } from "../setup/test";

const [, , [, paths]] = routes;

for (const [index, [, locale, { Privacy }]] of languages.entries()) {
    const { measurement, received } = Privacy;

    test(`the switch and the table say at once what the choice is in ${locale}`, async ({ page }) => {
        await page.goto(paths[index]);
        const toggle = page.getByRole("switch", { name: measurement.label });
        const table = page.getByRole("table", { name: received.title });
        const expectChoice = async (checked: boolean) => {
            await expect(toggle).toBeChecked({ checked });
            await expect(toggle).toContainText(checked ? measurement.on : measurement.off);
            await expect(table.getByText(received.on, { exact: true })).toHaveCount(checked ? 2 : 0);
            await expect(table.getByText(received.off, { exact: true })).toHaveCount(checked ? 0 : 2);
        };
        await expectChoice(true);
        await toggle.press("Space");
        await expectChoice(false);
        await page.reload();
        await expectChoice(false);
    });

    test(`the index reaches every section below the header in ${locale}`, async ({ page }) => {
        await page.goto(paths[index]);
        const links = page.getByRole("navigation", { name: Privacy.index }).getByRole("link");
        await expect(links).toHaveCount(6);
        for (const link of await links.all()) {
            await link.press("Enter");
            await expect(page).toHaveURL(paths[index] + (await link.getAttribute("href")));
            const heading = page.getByRole("heading", { level: 2, name: await link.innerText(), exact: true });
            await expect(heading).toBeInViewport({ ratio: 1 });
            const header = await page.getByRole("banner").boundingBox();
            expect((await heading.boundingBox())?.y).toBeGreaterThanOrEqual(header!.y + header!.height);
            await expect(link).toBeInViewport({ ratio: 1 });
        }
    });
}

for (const width of [1280, 390, 320]) {
    test(`the table keeps its columns and rows for screen readers at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto("/pt/privacidade");
        await expect(page.getByRole("table", { name: "O que o site recebe" })).toMatchAriaSnapshot(`
            - table "O que o site recebe":
                - rowgroup:
                    - row:
                        - columnheader "Dado"
                        - columnheader "O que é"
                        - columnheader "Para quê"
                - rowgroup:
                    - row:
                        - rowheader "Hospedagem e segurança"
                        - cell "Dados do acesso, incluindo o endereço IP."
                        - cell "Para entregar e proteger o site."
                    - row:
                        - rowheader "Visitas Ativada"
                        - cell "Página, origem do acesso, localização aproximada e aparelho."
                        - cell "Para saber o que é útil."
                    - row:
                        - rowheader "Desempenho Ativada"
                        - cell "Velocidade da página, aparelho, rede e país."
                        - cell "Para encontrar páginas lentas."
        `);
    });
}

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the page states no measurement choice", async ({ page }) => {
        await page.goto("/pt/privacidade");
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await expect(page.getByRole("main").getByText(/^(Ativada|Desativada)/)).toHaveCount(0);
    });
});
