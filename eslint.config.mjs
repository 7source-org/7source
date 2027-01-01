import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import { fixupConfigRules } from "@eslint/compat";
import playwright from "eslint-plugin-playwright";
import react from "eslint-plugin-react";
import vitest from "@vitest/eslint-plugin";
import nextConfig from "eslint-config-next";
import prettier from "eslint-config-prettier";
import globals from "globals";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// eslint-config-next v16 includes a "next/typescript" entry that registers @typescript-eslint
// through the "typescript-eslint" package. To avoid a double-registration conflict, we filter
// that entry out and use @typescript-eslint/eslint-plugin directly.
const nextConfigWithoutTS = nextConfig.filter((c) => !Object.prototype.hasOwnProperty.call(c.plugins ?? {}, "@typescript-eslint"));

// Dates people read go through next-intl's formatter in their time zone (.claude/rules/i18n.md): ISO slices, a "Z"
// glued on and toLocale*String show UTC or the browser's zone instead.
const noRawDates = [
    {
        selector:
            'CallExpression[callee.property.name=/^(slice|substring|substr|split)$/][callee.object.callee.property.name="toISOString"]',
        message: "Format dates with useFormatter/getFormatter in the person's time zone, not by slicing an ISO string.",
    },
    {
        selector: "CallExpression[callee.property.name=/^toLocale(Date|Time)?String$/]",
        message: "Format dates and numbers with useFormatter/getFormatter (the person's language and time zone).",
    },
];

const axeRestriction = { name: "@axe-core/playwright", message: "Use expectAccessible from tests/e2e/setup/axe.ts." };

/** @type {import("eslint").Linter.Config[]} */
const config = [
    // 1. Ignore generated folders
    {
        // .agents/skills (linked from .claude/skills): installed by `npx skills`, byte-identical with upstream (.agents/skills/README.md)
        ignores: [
            "**/node_modules/",
            "**/.next/",
            "**/out/",
            "coverage/",
            "playwright-report/",
            "tests/e2e/test-results/",
            ".agents/skills/",
            ".claude/skills/",
            // Other checkouts of this repository, left by agents
            ".claude/worktrees/",
        ],
    },
    // 2. Base ESLint recommended
    js.configs.recommended,
    // 3. Next.js flat config (without the next/typescript entry — filtered above)
    //    Registers: react, react-hooks, @next/next, import, jsx-a11y
    //    fixupConfigRules: eslint-plugin-react/import/jsx-a11y still use context.getFilename()
    //    (removed in ESLint 10) — @eslint/compat restores it with a compatibility shim.
    ...fixupConfigRules(nextConfigWithoutTS),
    // 4. React recommended (extra rules beyond next/core-web-vitals)
    ...fixupConfigRules([react.configs.flat.recommended]),
    // 5. TypeScript — single source of the @typescript-eslint plugin
    ...tsPlugin.configs["flat/recommended"],
    // 6. Vitest — co-located and shared test suites
    {
        ...vitest.configs.recommended,
        files: ["src/**/*.test.{ts,tsx}"],
    },
    // 7. Playwright — end-to-end tests
    {
        ...playwright.configs["flat/recommended"],
        files: ["tests/e2e/**/*.ts"],
    },
    // 8. Prettier — disables conflicting formatting rules (must come before the overrides)
    { rules: prettier.rules },
    // 9. Project overrides
    {
        languageOptions: {
            globals: {
                ...globals.browser,
                ...globals.node,
            },
            parser: tsParser,
            ecmaVersion: "latest",
            sourceType: "module",
            parserOptions: {
                ecmaFeatures: {
                    jsx: true,
                },
            },
        },

        settings: {
            react: {
                version: "detect",
            },
        },

        rules: {
            "@next/next/no-img-element": "warn",
            "@next/next/no-html-link-for-pages": "off", // only applies to the Pages Router; this project uses the App Router
            "@typescript-eslint/no-empty-object-type": "off",

            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                },
            ],

            "no-undef": "off", // TypeScript handles undefined variables via tsc
            "react/jsx-uses-react": "off",
            "react/react-in-jsx-scope": "off",
            "react/prop-types": "off",
            eqeqeq: ["warn", "always", { null: "ignore" }],
            "no-const-assign": "error",
            "no-duplicate-imports": "error",
            "no-useless-escape": "error",
        },
    },
    // 10. E2E tests — strict TypeScript + Playwright overrides
    {
        files: ["tests/e2e/**/*.ts"],
        languageOptions: {
            parser: tsParser,
            parserOptions: {
                project: "./tsconfig.json",
                tsconfigRootDir: __dirname,
            },
        },
        rules: {
            "@typescript-eslint/no-floating-promises": "error",
            "playwright/expect-expect": ["warn", { assertFunctionNames: ["expectAccessible", "expectAccessiblePage"] }],
            "playwright/no-conditional-expect": "off",
            "playwright/no-conditional-in-test": "off",
            // styling and structure change without the behavior changing (.claude/rules/testing.md, Locators)
            "no-restricted-syntax": [
                "error",
                {
                    selector: String.raw`CallExpression[callee.property.name="locator"] > Literal.arguments[value=/^[^\[]*\.[a-z_-]|\]\.[a-z_-]|:nth-|^(xpath=|\.\.|\x2F\x2F)/i]`,
                    message: "Locate by role, label or text, not by CSS class, position or XPath (.claude/rules/testing.md).",
                },
            ],
        },
    },
    {
        // every accessibility scan waits for a still page and lists the failing elements (tests/e2e/setup/axe.ts)
        files: ["tests/e2e/**/*.ts"],
        ignores: ["tests/e2e/setup/axe.ts"],
        rules: {
            "no-restricted-imports": ["error", { paths: [axeRestriction] }],
        },
    },
    {
        files: ["tests/e2e/specs/**/*.ts"],
        ignores: ["tests/e2e/specs/csp.spec.ts"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    paths: [
                        axeRestriction,
                        {
                            name: "@playwright/test",
                            importNames: ["test"],
                            message: "Import test from ../setup/test so unexpected CSP violations fail the test.",
                        },
                    ],
                },
            ],
        },
    },
    // 11. Conventions — enforced here so they don't depend on anyone reading docs
    {
        files: ["src/**/*.{ts,tsx}"],
        ignores: ["src/components/ui/**"],
        rules: {
            "no-console": "error",
            // a defaulted parameter before a required one can never use its default
            "default-param-last": "error",
        },
    },
    {
        files: ["src/app/**/*.tsx", "src/components/**/*.tsx"],
        ignores: ["src/components/ui/**"],
        rules: {
            // links and navigation keep the language in the address
            "no-restricted-imports": [
                "error",
                {
                    paths: [
                        { name: "next/link", message: "Use Link from @/i18n/navigation." },
                        {
                            name: "next/navigation",
                            importNames: ["redirect", "usePathname", "useRouter"],
                            message: "Import it from @/i18n/navigation.",
                        },
                    ],
                },
            ],
            // UI text comes from messages/*.json (useTranslations / getTranslations)
            "react/jsx-no-literals": ["error", { noStrings: true, ignoreProps: true, allowedStrings: ["·", "…", "—", "/", "|", ":"] }],
            // only semantic theme tokens — fixed colors don't follow the site's theme or dark mode
            "no-restricted-syntax": [
                "error",
                ...noRawDates,
                {
                    selector: String.raw`JSXAttribute[name.name="className"] Literal[value=/(^|\s|:)(bg|text|border|ring|fill|stroke|outline|divide|from|via|to|shadow|decoration|accent|caret|placeholder)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|black|white)(-\d{2,3})?(\/\d+)?(\s|$)/]`,
                    message: "Use theme tokens (bg-primary, text-muted-foreground...) instead of fixed colors.",
                },
                {
                    selector: String.raw`JSXAttribute[name.name="className"] Literal[value=/\[#[0-9a-fA-F]{3,8}\]/]`,
                    message: "Use theme tokens instead of hex colors.",
                },
                {
                    selector: 'JSXOpeningElement[name.name="Button"] JSXAttribute[name.name="render"] JSXOpeningElement[name.name="Link"]',
                    message:
                        "Links that look like buttons must be <Link className={buttonVariants(...)}> (never <Button render={<Link />}>).",
                },
            ],
        },
    },
];

export default config;
