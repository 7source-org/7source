// This test deliberately causes violations. The rest of the suite fails on them.
import { expect, test } from "@playwright/test";

test("pages, errors and static files carry the same policy", async ({ request }) => {
    const home = await request.get("/pt");
    const policy = home.headers()["content-security-policy"];
    expect(policy).toContain("default-src 'self'");
    if (process.env.E2E_BASE_URL) expect(policy).not.toContain("unsafe-eval");
    for (const path of ["/en/privacy", "/es/missing", "/brand/7source-horizontal-color.svg"]) {
        const response = await request.get(path);
        expect(response.headers()["content-security-policy"], path).toBe(policy);
    }
});

test("CSP blocks unrelated scripts, images and connections", async ({ page }) => {
    await page.goto("/pt");
    const violations = await page.evaluate(async () => {
        const origin = "https://unrelated.invalid";
        const blocked = new Set<string>();
        const complete = new Promise<string[]>((resolve) => {
            document.addEventListener("securitypolicyviolation", (event) => {
                if (event.blockedURI.startsWith(origin) && event.disposition === "enforce") blocked.add(event.effectiveDirective);
                if (blocked.size === 3) resolve([...blocked].sort());
            });
        });
        const script = document.createElement("script");
        script.src = origin + "/script.js";
        document.head.append(script);
        new Image().src = origin + "/image.png";
        void fetch(origin + "/data").catch(() => undefined);
        return complete;
    });
    expect(violations).toEqual(["connect-src", "img-src", "script-src-elem"]);
});
