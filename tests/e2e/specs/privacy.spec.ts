import { languages, routes } from "../setup/pages";
import { expect, test } from "../setup/test";

const [, , [, paths]] = routes;

for (const [index, [, locale, { Privacy }]] of languages.entries()) {
    test(`the measurement choice says at once what it is in ${locale}`, async ({ page }) => {
        await page.goto(paths[index]);
        const toggle = page.getByRole("switch", { name: Privacy.measurement.label });
        await expect(toggle).toBeChecked();
        await expect(toggle).toContainText(Privacy.measurement.on);
        await toggle.press("Space");
        await expect(toggle).not.toBeChecked();
        await expect(toggle).toContainText(Privacy.measurement.off);
    });
}
