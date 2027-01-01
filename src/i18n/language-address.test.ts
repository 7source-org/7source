import { expect, test } from "vitest";
import { languageAddress } from "./language-address";

test("a language change stays on the same page and leaves unknown addresses for the home page", () => {
    expect(languageAddress("pt-BR", "/about")).toBe("/sobre");
    expect(languageAddress("es-419", "/privacy")).toBe("/es/privacidad");
    expect(languageAddress("en", "/")).toBe("/en");
    expect(languageAddress("pt-BR", "/missing")).toBe("/");
    expect(languageAddress("en", "/[...rest]")).toBe("/en");
});
