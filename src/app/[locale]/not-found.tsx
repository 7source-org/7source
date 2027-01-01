import { useTranslations } from "next-intl";
import { actionLink } from "@/components/action-link";
import { PauseButton } from "@/components/motion/pause-button";
import { PixelDrawing } from "@/components/pixels/pixel-drawing";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
    const t = useTranslations("NotFound");
    return (
        <section className="wrap flex min-h-[min(41.25rem,72vh)] flex-col items-center pt-[clamp(2rem,5vw,4.5rem)] pb-[clamp(4rem,8vw,7rem)] text-center">
            <PixelDrawing drawing="lost" scene="wave" label={t("drawing")} className="max-w-205" />
            <div className="text-ink-muted">
                <PauseButton />
            </div>
            <h1 className="mt-5.5">{t("heading")}</h1>
            <p className="lead mt-5 mb-8">{t("description")}</p>
            <div className="flex flex-wrap justify-center gap-3">
                <Link href="/" className={buttonVariants({ className: actionLink + " hover:bg-primary-hover" })}>
                    {t("home")}
                </Link>
                <Link href={{ pathname: "/", hash: "advenia" }} className={buttonVariants({ variant: "outline", className: actionLink })}>
                    {t("tools")}
                </Link>
            </div>
        </section>
    );
}
