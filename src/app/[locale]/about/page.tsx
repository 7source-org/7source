import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { ContactEmail } from "@/components/contact-email";
import { PageData } from "@/components/json-ld";
import { PixelDrawing } from "@/components/pixels/pixel-drawing";
import { pageMetadata } from "@/i18n/metadata";
import { cn } from "@/lib/utils";

const principles = [
    ["bible", "bible"],
    ["service", "heart"],
    ["open", "door"],
] as const;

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
            <section>
                <div className="wrap flex flex-col items-center pt-[clamp(2rem,4vw,3.5rem)] pb-9 text-center">
                    <h1>{t("heading")}</h1>
                    <p className="lead mt-5.5">{t("intro")}</p>
                </div>
                {/* The board is wider than the screen: the church stays in the middle and the sides are cut. */}
                <div className="flex justify-center overflow-hidden bg-linear-to-b from-surface-base to-surface-tint">
                    <PixelDrawing
                        drawing="town"
                        label={t("drawing")}
                        className="w-[1350px] shrink-0 sm:w-[max(200%,1800px)] xl:w-[max(100%,2400px)]"
                    />
                </div>
            </section>
            <Duo drawing={<PixelDrawing drawing="needs" label={t("beginning.drawing")} />}>
                <h2 className="mb-6">{t("beginning.title")}</h2>
                <div className="space-y-4">
                    <p>{t("beginning.need")}</p>
                    <p>{t("beginning.areas")}</p>
                    <p>{t("beginning.first")}</p>
                </div>
            </Duo>
            <section className="on-deep section-space bg-surface-deep">
                <div className="wrap flex flex-col items-center text-center">
                    <h2 className="mb-6.5">{t("church.title")}</h2>
                    <div className="max-w-[32em] space-y-4.5 text-[clamp(1.1875rem,1.7vw,1.4375rem)] leading-normal text-ink-on-deep/85">
                        <p>{t("church.harmony")}</p>
                        <p>{t("church.independence")}</p>
                    </div>
                </div>
            </section>
            <section className="wrap section-space">
                <h2 className="text-center">{t("principles.title")}</h2>
                <ul className="mt-13 grid gap-12 text-center lg:grid-cols-3 lg:gap-[clamp(1.75rem,5vw,4.5rem)]">
                    {principles.map(([principle, drawing]) => (
                        <li key={principle}>
                            <PixelDrawing drawing={drawing} className="mx-auto mb-6.5 max-w-37.5" />
                            <h3 className="mb-2 text-[1.4375rem]">{t(`principles.${principle}.title`)}</h3>
                            <p className="text-ink-muted">{t(`principles.${principle}.body`)}</p>
                        </li>
                    ))}
                </ul>
            </section>
            <Duo flip drawing={<PixelDrawing drawing="review" size={48} label={t("ai.drawing")} />}>
                <h2 className="mb-6">{t("ai.title")}</h2>
                <p>{t("ai.body")}</p>
            </Duo>
            <Contact />
        </>
    );
}

/** A drawing beside its text, above it on phones. With `flip`, the drawing goes to the right, on a tinted background. */
function Duo({ drawing, flip, children }: { drawing: React.ReactNode; flip?: boolean; children: React.ReactNode }) {
    return (
        <section className={cn("section-space", flip && "bg-surface-tint")}>
            <div
                className={cn(
                    "wrap grid items-center gap-[clamp(2.5rem,6vw,5.5rem)]",
                    flip ? "lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]" : "lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]",
                )}>
                <div className={cn("w-full max-w-50 lg:justify-self-center", flip ? "lg:order-last lg:max-w-75" : "lg:max-w-90")}>
                    {drawing}
                </div>
                <div className="min-w-0 text-lg/[1.6]">{children}</div>
            </div>
        </section>
    );
}

function Contact() {
    const t = useTranslations("Contact");
    return (
        <Duo drawing={<PixelDrawing drawing="letter" size={48} label={t("drawing")} />}>
            <h2 id="contact" className="mb-6 scroll-mt-6">
                {t("heading")}
            </h2>
            <p className="text-[clamp(1.3125rem,2vw,1.6875rem)] font-bold tracking-[-0.02em]">
                <ContactEmail className="text-link" />
            </p>
            <p className="mt-4">{t("reply")}</p>
            <h3 className="mt-7 mb-2">{t("errorTitle")}</h3>
            <p>{t("error")}</p>
        </Duo>
    );
}
