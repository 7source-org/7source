// @vitest-environment node
import { spawnSync } from "node:child_process";
import { expect, test } from "vitest";

test.each([
    ["fix: resolve public ticket #42", 0],
    ["fix(i18n): preserve URL casing", 0],
    ["fix: restore focus for ticket-04", 1],
    ["fix: remove batch-12 notes", 1],
    ["docs: update initiatives/example/issues/04-example.md", 1],
    ["fix: improve layout\n\nSee .scratch/sample", 1],
    ["fix: Improve layout", 1],
    ["fix: resolve ticket 42", 1],
])("checks the public message %s", (input, expected) => {
    const result = spawnSync("commitlint", [], { input, encoding: "utf8" });
    expect(result.status).toBe(expected);
});
