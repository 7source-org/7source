import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./logo";

describe("Logo", () => {
    it("is announced once, by the brand name", () => {
        render(<Logo />);
        expect(screen.getAllByRole("img")).toHaveLength(1);
        expect(screen.getByRole("img", { name: "7Source" })).toBeInTheDocument();
    });
});
