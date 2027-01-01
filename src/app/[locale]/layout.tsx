import { ViewTransition } from "react";
import { Measurement } from "@/components/measurement";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { siteOrigin } from "@/i18n/metadata";
import type { Metadata, Viewport } from "next";
import "../globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Providers } from "@/components/providers";
import { fontSans } from "../fonts";

// Next uses layout metadata when a page throws notFound(). Published pages override both fields.
export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations("NotFound");
    return {
        metadataBase: new URL(siteOrigin),
        title: t("title"),
        description: t("description"),
        manifest: "/site.webmanifest",
    };
}

/** `--background` of theme.css in each theme. */
export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#0a0f1a" },
    ],
};

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const [locale, { Header: headerMessages, Motion }] = await Promise.all([getLocale(), getMessages()]);

    return (
        // suppressHydrationWarning: next-themes sets the theme class before hydration
        <html lang={locale} className={fontSans.variable} suppressHydrationWarning>
            <body className="flex min-h-dvh flex-col">
                <NextIntlClientProvider messages={{ Header: headerMessages, Motion }}>
                    <Providers>
                        <Header />
                        <ViewTransition name="page">
                            <main id="content" tabIndex={-1} className="flex flex-1 flex-col">
                                {children}
                            </main>
                        </ViewTransition>
                        <Footer />
                        {process.env.VERCEL === "1" && <Measurement />}
                    </Providers>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
