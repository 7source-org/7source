import { useFormatter, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { PageData } from "@/components/json-ld";
import { MeasurementSwitch } from "@/components/measurement";
import { pageMetadata } from "@/i18n/metadata";
import { useRegistration } from "@/lib/site-facts";

export async function generateMetadata() {
    const [locale, t] = await Promise.all([getLocale(), getTranslations("Privacy")]);
    return pageMetadata(locale, "/privacy", t("title"), t("description"));
}

export default function PrivacyPage() {
    const t = useTranslations("Privacy");
    const format = useFormatter();
    const { date } = useRegistration();
    const updated = format.dateTime(new Date(date), { dateStyle: "long", timeZone: "UTC" });
    return (
        <>
            <PageData href="/privacy" name={t("title")} description={t("description")} />
            <div className="wrap max-w-185 pt-9 pb-16 lg:pt-18 lg:pb-28">
                <h1>{t("heading")}</h1>
                <p className="lead mt-5">{t("intro")}</p>
                <p className="mt-3.5 text-[0.9375rem] text-ink-muted">{t("updated", { date: updated })}</p>
                <section className="mt-12">
                    <h2 className="text-[clamp(1.5625rem,2.2vw,1.9375rem)] leading-[1.15]">{t("measurement.title")}</h2>
                    <div className="mt-4.5">
                        <MeasurementSwitch label={t("measurement.label")} on={t("measurement.on")} off={t("measurement.off")} />
                    </div>
                    <p className="mt-4.5 text-base text-ink-muted">{t("measurement.choice")}</p>
                </section>
            </div>
        </>
    );
}
