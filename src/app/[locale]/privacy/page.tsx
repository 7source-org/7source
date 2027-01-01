import { useFormatter, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { ContactEmail } from "@/components/contact-email";
import { PageData } from "@/components/json-ld";
import { MeasurementLabel, MeasurementSwitch } from "@/components/measurement";
import { pageMetadata } from "@/i18n/metadata";
import { useRegistration } from "@/lib/site-facts";

const sections = ["measurement", "received", "processor", "storage", "rights", "responsible"] as const;

export async function generateMetadata() {
    const [locale, t] = await Promise.all([getLocale(), getTranslations("Privacy")]);
    return pageMetadata(locale, "/privacy", t("title"), t("description"));
}

export default function PrivacyPage() {
    const t = useTranslations("Privacy");
    const footer = useTranslations("Footer");
    const format = useFormatter();
    const registration = useRegistration();
    const updated = format.dateTime(new Date(registration.date), { dateStyle: "long", timeZone: "UTC" });
    return (
        <>
            <PageData href="/privacy" name={t("title")} description={t("description")} />
            <div className="wrap grid gap-x-[clamp(2.5rem,7vw,6.5rem)] pt-[clamp(2.25rem,5vw,4.5rem)] pb-[clamp(4rem,8vw,7rem)] lg:grid-cols-[250px_minmax(0,740px)]">
                <header className="pb-8 lg:col-start-2 lg:pb-12">
                    <h1>{t("heading")}</h1>
                    <p className="lead mt-5">{t("intro")}</p>
                    <p className="mt-3.5 text-[0.9375rem] leading-[1.8] text-ink-muted">{t("updated", { date: updated })}</p>
                </header>
                <nav
                    aria-labelledby="index"
                    className="sticky top-[calc(var(--header-height)+1.75rem)] hidden self-start text-base leading-[1.35] lg:block">
                    <p id="index" className="pb-2.5 font-bold">
                        {t("index")}
                    </p>
                    <ul>
                        {sections.map((section) => (
                            <li key={section}>
                                <a
                                    href={`#${section}`}
                                    className="block border-l-2 py-2.5 pl-4 text-ink-muted hover:border-link hover:text-link">
                                    {t(`${section}.title`)}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <div className="min-w-0 space-y-14">
                    <Section id="measurement">
                        <div className="rounded-[28px] border bg-surface-raised p-[clamp(1.375rem,2.6vw,2.25rem)] shadow-md">
                            <MeasurementSwitch label={t("measurement.label")} on={t("measurement.on")} off={t("measurement.off")} />
                            <p className="mt-4.5 text-base leading-[1.6] text-ink-muted">{t("measurement.choice")}</p>
                        </div>
                    </Section>
                    <Section id="received">
                        <ReceivedTable />
                        <p className="mt-5.5">{t("received.cookies")}</p>
                    </Section>
                    <Section id="processor">
                        <p>{t("processor.body")}</p>
                        <p className="mt-3.5">
                            <a
                                href="https://vercel.com/legal/privacy-notice"
                                className="text-link underline underline-offset-3 hover:decoration-2">
                                {t("processor.notice")}
                            </a>
                        </p>
                    </Section>
                    <Section id="storage">
                        <p>{t("storage.body")}</p>
                    </Section>
                    <Section id="rights">
                        <p>{t("rights.body")}</p>
                        <p className="mt-3.5 text-[clamp(1.3125rem,2vw,1.6875rem)] font-bold tracking-[-0.02em]">
                            <ContactEmail className="text-link" />
                        </p>
                        <p className="mt-3.5">{t("rights.authority")}</p>
                    </Section>
                    <Section id="responsible">
                        <p>{footer("registration", registration)}</p>
                    </Section>
                </div>
            </div>
        </>
    );
}

function Section({ id, children }: { id: (typeof sections)[number]; children: React.ReactNode }) {
    const t = useTranslations("Privacy");
    return (
        <section id={id}>
            <h2 id={`${id}-title`} className="mb-4.5 text-[clamp(1.5625rem,2.2vw,1.9375rem)] leading-[1.15]">
                {t(`${id}.title`)}
            </h2>
            {children}
        </section>
    );
}

// Rows are grids, stacked on phones. Some browsers drop a table's semantics when its display changes: the roles keep them.
function ReceivedTable() {
    const t = useTranslations("Privacy.received");
    const row = "grid gap-x-5 gap-y-1.5 border-b sm:grid-cols-[1fr_1.4fr_1fr]";
    return (
        <table role="table" aria-labelledby="received-title" className="block text-left text-base leading-[1.45]">
            <thead role="rowgroup" className="block max-sm:sr-only">
                <tr role="row" className={`${row} pb-4.5 text-sm text-ink-muted`}>
                    {(["data", "what", "why"] as const).map((column) => (
                        <th key={column} role="columnheader" scope="col" className="font-medium">
                            {t(column)}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody role="rowgroup" className="block">
                {(["hosting", "visits", "performance"] as const).map((data) => (
                    <tr key={data} role="row" className={`${row} py-4.5`}>
                        <th role="rowheader" scope="row" className="font-bold">
                            {t(`${data}.title`)}
                            {data !== "hosting" && <MeasurementLabel on={t("on")} off={t("off")} />}
                        </th>
                        <td role="cell">{t(`${data}.what`)}</td>
                        <td role="cell">{t(`${data}.why`)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
