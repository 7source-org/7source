import { describe, expect, it } from "vitest";
import { locales } from "@/i18n/config";
import { foundCircles, gridLetters, LETTERS, PUZZLES } from "./puzzles";

type Place = (typeof PUZZLES)["en"]["wordSearch"]["places"][number];

const STEP = { across: [0, 1], down: [1, 0], diagonal: [1, 1] };

/** The letters a grid has where a word should be. */
const read = (grid: string[], { word, direction, row, column }: Place) => {
    const [down, right] = STEP[direction];
    return [...word].map((_, index) => grid[row + index * down]?.[column + index * right] ?? " ").join("");
};

const transpose = (grid: string[]) => [...grid[0]].map((_, column) => grid.map((row) => row[column]).join(""));

/** Where every run of two or more letters starts, and its letters. */
const runs = (grid: string[]) =>
    grid.flatMap((text, row) => [...text.matchAll(/[^.]{2,}/g)].map(({ 0: letters, index }) => ({ row, column: index, letters })));

it("drops accents in a grid and keeps Ñ", () => {
    expect(gridLetters("CORAÇÃO")).toBe("CORACAO");
    expect(gridLetters("NIÑO")).toBe("NIÑO");
});

describe.each(locales)("the magazine in %s", (locale) => {
    const { crossword, wordSearch } = PUZZLES[locale];

    it("has every crossword entry where its grid says, and no other word", () => {
        const { grid, places } = crossword;
        const written = [
            ...runs(grid).map(({ row, column, letters }) => `across ${row} ${column} ${letters}`),
            ...runs(transpose(grid)).map(({ row, column, letters }) => `down ${column} ${row} ${letters}`),
        ];
        expect(new Set(grid.map((row) => row.length)).size).toBe(1);
        expect(written.sort()).toEqual(
            places.map(({ word, direction, row, column }) => `${direction} ${row} ${column} ${gridLetters(word)}`).sort(),
        );
        expect(places).toHaveLength(9);
    });

    it("has agreeing letters in every crossing, and every entry crosses another", () => {
        const squares = new Map<string, { letter: string; word: string }[]>();
        for (const { word, direction, row, column } of crossword.places) {
            const [down, right] = STEP[direction];
            [...gridLetters(word)].forEach((letter, index) => {
                const square = `${row + index * down},${column + index * right}`;
                squares.set(square, [...(squares.get(square) ?? []), { letter, word }]);
            });
        }
        const crossings = [...squares.values()].filter((entries) => entries.length > 1);
        expect(crossings.filter(([one, other]) => one.letter !== other.letter)).toEqual([]);

        const reached = new Set([crossword.solved]);
        for (let size = 0; size !== reached.size;) {
            size = reached.size;
            for (const pair of crossings) if (pair.some(({ word }) => reached.has(word))) pair.forEach(({ word }) => reached.add(word));
        }
        expect([...reached].sort()).toEqual(crossword.places.map(({ word }) => word).sort());
    });

    it("numbers the crossword in reading order", () => {
        const starts = crossword.places.map(({ row, column }) => row * 100 + column);
        const order = [...new Set(starts)].sort((a, b) => a - b);
        expect(crossword.places.map(({ number }) => number)).toEqual(starts.map((start) => order.indexOf(start) + 1));
    });

    it("has every word of the word search once, where its grid says", () => {
        const { grid, places } = wordSearch;
        expect(grid.map((row) => row.length)).toEqual(Array(13).fill(13));
        expect(places.map((place) => read(grid, place))).toEqual(places.map(({ word }) => gridLetters(word)));
        expect(places).toHaveLength(11);

        const squares = grid.flatMap((text, row) => [...text].map((_, column) => ({ row, column })));
        const directions = ["across", "down", "diagonal"] as const;
        const times = (word: string) =>
            directions.flatMap((direction) => squares.filter((square) => read(grid, { ...square, word, direction }) === gridLetters(word)))
                .length;
        expect(places.filter(({ word }) => times(word) !== 1)).toEqual([]);
    });

    it("circles the four words written from left to right, from top to bottom", () => {
        const found = foundCircles(locale).map(({ x, y, width }) => {
            const column = Math.floor((x - LETTERS.left) / LETTERS.size);
            const text = wordSearch.grid[Math.floor((y - LETTERS.top) / LETTERS.size)];
            return text.slice(column, column + Math.ceil(width / LETTERS.size));
        });
        const across = wordSearch.places.filter(({ direction }) => direction === "across").sort((a, b) => a.row - b.row);
        expect(found).toEqual(across.map(({ word }) => gridLetters(word)));
        expect(found).toHaveLength(4);
    });
});
