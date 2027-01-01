import { useTranslations } from "next-intl";
import { actionLink } from "@/components/action-link";
import { PauseButton } from "@/components/motion/pause-button";
import { PixelDrawing } from "@/components/pixels/pixel-drawing";
import { buttonVariants } from "@/components/ui/button";

export function Opening() {
    const t = useTranslations("Home");
    return (
        <section className="wrap grid items-center gap-5 pt-5 pb-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14 lg:pt-8 lg:pb-18">
            <div>
                <h1>{t("heading")}</h1>
                <p className="lead mt-6.5 mb-8.5">{t("intro")}</p>
                <div className="flex flex-wrap gap-3">
                    <a href="#advenia" className={buttonVariants({ className: actionLink + " hover:bg-primary-hover" })}>
                        {t("meetAdvenia")}
                    </a>
                    <a href="#free" className={buttonVariants({ variant: "outline", className: actionLink })}>
                        {t("whyFree")}
                    </a>
                </div>
            </div>
            <div className="flex flex-col items-center gap-2 text-ink-muted">
                <PixelDrawing drawing="tree" size={30} scene="grow" label={t("drawing")} className="max-w-75 lg:max-w-125" />
                <PauseButton />
            </div>
        </section>
    );
}
