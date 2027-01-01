import { NextIntlClientProvider, useLocale, useMessages, useTranslations } from "next-intl";
import { actionLink } from "@/components/link-styles";
import { ThemeLogo } from "@/components/logo";
import type { Locale } from "@/i18n/config";
import { ScheduleBoard } from "./schedule-board";

const addresses: Record<Locale, string> = {
    "pt-BR": "https://advenia.7source.org/pt",
    en: "https://advenia.7source.org/en",
    "es-419": "https://advenia.7source.org/es",
};

export function Advenia() {
    const t = useTranslations("Advenia");
    const locale = useLocale();
    const { after } = useMessages().Advenia;
    return (
        <section id="advenia" className="section-space bg-surface-subtle">
            <div className="wrap">
                <ThemeLogo
                    label={t("logo")}
                    file="advenia-horizontal-color"
                    darkFile="advenia-horizontal-white"
                    width={1007}
                    height={256}
                    className="block h-9.5"
                />
                <h2 className="mt-5.5 mb-10">{t("heading")}</h2>
                <div className="grid gap-[clamp(2rem,5vw,4.5rem)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
                    <div>
                        <h3 className="mb-4.5">{t("before.title")}</h3>
                        <Conversation />
                        <p className="mt-5 text-ink-muted">{t("before.body")}</p>
                    </div>
                    <div>
                        <h3 className="mb-4.5">{t("after.title")}</h3>
                        <NextIntlClientProvider messages={{ Advenia: { after } }}>
                            <ScheduleBoard />
                        </NextIntlClientProvider>
                        <p className="mt-5 text-ink-muted">{t("after.body")}</p>
                    </div>
                </div>
                <div className="mt-12 mb-4.5 flex flex-col items-start justify-between gap-8 border-t pt-7 lg:flex-row lg:items-center">
                    <p className="max-w-[38em]">{t("next")}</p>
                    <a href={addresses[locale]} className={actionLink()}>
                        {t("visit")}
                    </a>
                </div>
                <p className="text-sm leading-normal text-ink-muted">{t("requirements")}</p>
            </div>
        </section>
    );
}

function Conversation() {
    const t = useTranslations("Advenia.before");
    const bubble = "max-w-[88%] px-3.75 py-2.75 leading-[1.45] shadow-sm";
    return (
        <figure aria-label={t("conversation")} className="rounded-[1.375rem] border bg-surface-subtle p-6">
            <ul className="grid gap-2.5">
                <li className={`${bubble} justify-self-start rounded-2xl bg-surface-raised rounded-tl-sm`}>
                    <p className="text-sm font-bold text-accent-ink">{t("sender")}</p>
                    <p>{t("cancel")}</p>
                </li>
                {(["search", "askTiago", "askSofia"] as const).map((message) => (
                    <li key={message} className={`${bubble} relative justify-self-end rounded-2xl rounded-tr-sm bg-success-soft`}>
                        <p className="sr-only">{t("you")}</p>
                        <p>{t(message)}</p>
                    </li>
                ))}
            </ul>
            <p className="mt-2.5 text-sm text-ink-muted">{t("time")}</p>
        </figure>
    );
}
