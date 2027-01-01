import { expect, test as base } from "@playwright/test";

export const test = base.extend({
    page: async ({ page }, runTest) => {
        const violations: string[] = [];
        page.on("console", (message) => {
            if (/content security policy/i.test(message.text())) violations.push(message.text());
        });
        await runTest(page);
        expect(violations, "Unexpected CSP violations").toEqual([]);
    },
});

export { expect };
