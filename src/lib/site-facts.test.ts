import { expect, it } from "vitest";
import { checkPublication } from "./site-facts";

const registration = { name: "Example", number: "123", date: "2026-01-01" };
it.each(["name", "number", "date"])("blocks a placeholder %s only on Vercel production", (key) => {
    const facts = { ...registration, [key]: "[pending]" };
    expect(() => checkPublication(facts, "production")).toThrow(key);
    for (const environment of [undefined, "preview", "development"]) expect(() => checkPublication(facts, environment)).not.toThrow();
});
it("accepts completed facts", () => expect(() => checkPublication(registration, "production")).not.toThrow());
