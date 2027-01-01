import { expect, test, vi, afterEach } from "vitest";
import config from "../../next.config";

afterEach(() => {
    vi.unstubAllEnvs();
});

test.each([undefined, "development", "preview", "production"])("crawler headers in %s", async (environment) => {
    vi.stubEnv("VERCEL_ENV", environment);
    const rules = await config.headers?.();
    const headers = rules?.find((rule) => rule.source === "/(.*)")?.headers;
    expect(headers).toBeDefined();
    const directives = headers?.filter(({ key }) => key.toLowerCase() === "x-robots-tag").map(({ value }) => value);
    expect(directives).toEqual(environment === "production" ? [] : ["noindex"]);
});
