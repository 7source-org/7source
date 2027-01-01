import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useRegistration } from "@/lib/site-facts";
import { ContactEmail } from "./contact-email";
import { Logo } from "./logo";
import { PageLinks } from "./page-links";
import { PixelDrawing } from "./pixels/pixel-drawing";

const link = "py-[5px] underline-offset-4 hover:underline aria-[current=page]:underline";

export function Footer() {
    const t = useTranslations("Footer");
    const header = useTranslations("Header");
    const registration = useRegistration();
    return (
        <footer className="on-deep bg-surface-footer py-14">
            <div className="wrap">
                <figure className="flex items-center gap-4 border-b border-ink-on-deep/17 pb-9">
                    <PixelDrawing drawing="seed" size={16} className="w-10 shrink-0" />
                    <div>
                        <blockquote className="text-xl leading-[1.6] font-[650]">{t("verse")}</blockquote>
                        <figcaption className="text-[0.9375rem] font-[650] text-ink-on-deep-muted">{t("reference")}</figcaption>
                    </div>
                </figure>
                <div className="grid gap-7 pt-9 lg:grid-cols-[2fr_1fr_1fr] lg:gap-12">
                    <div>
                        <Link href="/" aria-label={header("home")} className="inline-flex max-w-full">
                            <Logo onDeep className="h-7" />
                        </Link>
                        <p className="mt-4.5 max-w-[30em] text-[0.9375rem] text-ink-on-deep-muted">{t("ministry")}</p>
                    </div>
                    <nav aria-label={t("navigation")} className="flex flex-col items-start gap-0.5">
                        <PageLinks className={link} />
                        <Link href="/privacy" className={link}>
                            {t("privacy")}
                        </Link>
                    </nav>
                    <div>
                        <p className="text-sm leading-[1.6] text-ink-on-deep-muted">{t("write")}</p>
                        <ContactEmail className="text-inherit" />
                    </div>
                </div>
                <p className="mt-9 text-sm text-ink-on-deep-muted">{t("registration", registration)}</p>
            </div>
        </footer>
    );
}
