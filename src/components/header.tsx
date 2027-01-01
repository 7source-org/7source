import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { Logo } from "./logo";
import { PageLinks } from "./page-links";
import { PhoneMenu } from "./phone-menu";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
    const t = useTranslations("Header");
    return (
        <>
            <a
                href="#content"
                className="sr-only focus:fixed focus:top-2 focus:left-4 focus:z-50 focus:not-sr-only focus:rounded-md focus:bg-background focus:p-3">
                {t("skip")}
            </a>
            <header className="sticky top-0 z-(--z-sticky) bg-surface-base/90 backdrop-blur-md backdrop-saturate-150">
                <nav aria-label={t("navigation")} className="wrap flex min-h-(--header-height) flex-wrap items-center justify-between">
                    <Link href="/" aria-label={t("home")} className="flex max-w-full py-2">
                        <Logo className="h-7" />
                    </Link>
                    <div className="flex items-center gap-1">
                        <div className="mr-4 hidden items-center gap-8 lg:flex">
                            <PageLinks className="inline-flex min-h-11 items-center text-base font-[650] text-ink decoration-accent-ink decoration-2 underline-offset-8 hover:text-link aria-[current=page]:underline" />
                        </div>
                        <LocaleSwitcher />
                        <ThemeToggle label={t("theme")} />
                        <PhoneMenu />
                    </div>
                </nav>
            </header>
        </>
    );
}
