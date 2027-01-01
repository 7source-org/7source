import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { ContactEmail } from "@/components/contact-email";
import { PageData } from "@/components/json-ld";
import { pageMetadata } from "@/i18n/metadata";

export async function generateMetadata() {
    const [locale, t] = await Promise.all([getLocale(), getTranslations("About")]);
    return pageMetadata(locale, "/about", t("title"), t("description"));
}

export default function AboutPage() {
    const t = useTranslations("About");
    return (
        <>
            <PageData
                href="/about"
                name={t("title")}
                description={t("description")}
                ministry={`${t("church.harmony")} ${t("church.independence")}`}
            />
            <section className="wrap flex flex-col items-center py-8 text-center lg:pt-14 lg:pb-9">
                <h1>{t("heading")}</h1>
                <p className="lead mt-5.5">{t("intro")}</p>
            </section>
            <Contact />
        </>
    );
}

function Contact() {
    const t = useTranslations("Contact");
    return (
        <section id="contact" className="section-space">
            <div className="wrap max-w-(--container-prose) text-lg">
                <h2>{t("heading")}</h2>
                <p className="mt-6 text-[clamp(1.3125rem,2vw,1.6875rem)] font-bold tracking-[-0.02em]">
                    <ContactEmail className="text-link" />
                </p>
                <p className="mt-4">{t("reply")}</p>
                <h3 className="mt-7">{t("errorTitle")}</h3>
                <p className="mt-2">{t("error")}</p>
            </div>
        </section>
    );
}
