import { expect, test } from "vitest";
import { entryLocale } from "./entry";

test.each([
    ["pt-BR,pt;q=0.9,en;q=0.8", "pt-BR"],
    ["pt-PT", "pt-BR"],
    ["en-GB,en;q=0.9", "en"],
    ["es-MX,es;q=0.9,en;q=0.8", "es-419"],
    ["fr-FR,fr;q=0.9", "en"],
    ["fr-FR,es;q=0.5,en;q=0.3", "es-419"],
    ["en;q=0.2, pt ; q=0.7", "pt-BR"],
    ["es;q=0,de", "en"],
])("a browser that asks for %s opens in %s", (header, locale) => {
    expect(entryLocale(undefined, header)).toBe(locale);
});

test.each([null, "", "*", "en;q=invalid"])("a request without a stated language (%s) opens in Portuguese", (header) => {
    expect(entryLocale(undefined, header)).toBe("pt-BR");
});

test("the chosen language comes before the browser's, unless the site does not have it", () => {
    expect(entryLocale("pt-BR", "en-US")).toBe("pt-BR");
    expect(entryLocale("fr", "es-AR")).toBe("es-419");
});
