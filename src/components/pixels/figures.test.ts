import { expect, it } from "vitest";
import { readDrawing, type Board, type Figure } from "./figures";

/** One character per cell: the tone in base 17, or a dot for an empty cell. */
function rows(name: Figure | Board, size?: number) {
    const { columns, rows, cells } = readDrawing(name, size);
    const board = Array.from({ length: rows }, () => Array.from({ length: columns }, () => "."));
    for (const { x, y, tone } of cells) board[y][x] = tone.toString(17);
    return board.map((row) => row.join(""));
}

it("reads curves into cells, with later shapes over earlier ones", () => {
    expect(rows("seed", 16)).toEqual([
        "................",
        "...........33...",
        ".......33333331.",
        "......334333321.",
        "....33443333211.",
        "....34433332211.",
        "...33433332211..",
        "...34333322111..",
        "..333333222111..",
        "..33333222111...",
        "..33332221111...",
        "..3332211111....",
        "...32211111.....",
        "...211111.......",
        "................",
        "................",
    ]);
});

it("leaves no pixel without another beside it", () => {
    expect(rows("sprout", 12)).toEqual([
        "............",
        ".........66.",
        "88.....6665.",
        ".788...6655.",
        ".7778.6655..",
        "..7778655...",
        "...7776.....",
        ".....66.....",
        ".....66.....",
        ".....66.....",
        ".....66.....",
        ".....66.....",
    ]);
});

it("keeps the hole of the zero empty", () => {
    const zero = rows("zero");
    expect(zero[11]).toBe("...333333......322222...");
    expect(zero[20]).toBe("......111111111111......");
});

const figures: Figure[] = [
    "seed",
    "sprout",
    "tree",
    "give",
    "church",
    "calendar",
    "bible",
    "heart",
    "door",
    "review",
    "letter",
    "cross",
    "book",
    "four",
    "zero",
];

it.each(figures)("reads %s at the sizes the site shows", (figure) => {
    for (const size of [12, 24, 48]) {
        const { columns, rows, cells } = readDrawing(figure, size);
        expect([columns, rows]).toEqual([size, size]);
        expect(cells.length).toBeGreaterThan(size);
        expect(cells.every(({ x, y, tone }) => x >= 0 && x < size && y >= 0 && y < size && tone >= 1 && tone <= 16)).toBe(true);
    }
});

it.each([
    ["town", 300, 50],
    ["lost", 84, 33],
    ["needs", 52, 50],
] as const)("keeps every figure of the wide board %s inside it", (board, columns, height) => {
    const drawing = readDrawing(board);
    expect([drawing.columns, drawing.rows]).toEqual([columns, height]);
    expect(drawing.cells.every(({ x, y }) => x >= 0 && x < columns && y >= 0 && y < height)).toBe(true);
});

it("stands the town on two rows of ground", () => {
    const town = rows("town");
    expect(town[49]).toBe("6".repeat(300));
    expect(town[48]).toBe("7".repeat(300));
    // The door of the church, in the middle, reaches the ground.
    expect(town[47].slice(147, 153)).toBe("111111");
});
