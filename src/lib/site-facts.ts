import { useTranslations } from "next-intl";

export const contactEmail = "hello@7source.org";

export function useRegistration() {
    const t = useTranslations("SiteFacts");
    const facts = { name: t("name"), number: t("number"), date: t("date") };
    checkPublication(facts, process.env.VERCEL_ENV);
    return facts;
}

export function checkPublication(facts: { name: string; number: string; date: string }, environment: string | undefined) {
    if (environment !== "production") return;
    const missing = Object.entries(facts)
        .filter(([, value]) => !value.trim() || value.includes("["))
        .map(([key]) => key);
    if (missing.length)
        throw new Error(
            `Complete SiteFacts before publishing (registered name, CNPJ number, publication date). Missing: ${missing.join(", ")}`,
        );
}
