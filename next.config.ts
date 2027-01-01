import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

// Both v2 SDKs use same-origin paths, including Vercel's dynamic intake URLs.
// https://vercel.com/docs/analytics/package and https://vercel.com/docs/speed-insights/package
const development = process.env.NODE_ENV === "development";
const contentSecurityPolicy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(!development ? ["upgrade-insecure-requests"] : []),
].join("; ");

const securityHeaders = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    // Browsers ignore it over plain HTTP, so it is harmless in development
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

// Addresses that left the site. They apply before language routing, so each one keeps the visitor's language.
const redirects = [
    // Portuguese had no prefix at first
    { source: "/sobre", destination: "/pt/sobre", permanent: true },
    { source: "/privacidade", destination: "/pt/privacidade", permanent: true },
    { source: "/materiais/advenia", destination: "https://advenia.7source.org/pt", permanent: true },
    { source: "/en/materials/advenia", destination: "https://advenia.7source.org/en", permanent: true },
    { source: "/es/materiales/advenia", destination: "https://advenia.7source.org/es", permanent: true },
    // Temporary, because browsers keep a permanent redirect
    { source: "/materiais", destination: "/pt", permanent: false },
    { source: "/en/materials", destination: "/en", permanent: false },
    { source: "/es/materiales", destination: "/es", permanent: false },
    { source: "/como-contribuir", destination: "/pt/sobre#contact", permanent: true },
    { source: "/en/contribute", destination: "/en/about#contact", permanent: true },
    { source: "/es/como-contribuir", destination: "/es/acerca-de#contact", permanent: true },
];

const nextConfig: NextConfig = {
    poweredByHeader: false,
    // `next build` checks the site's types only: a test still red never blocks a production build (`npm run typecheck`
    // checks the tests).
    typescript: { tsconfigPath: "tsconfig.build.json" },
    // `next dev` only: serve dev assets and the HMR socket to any host, so it works behind a remote proxy (code-server's
    // port domains, a tunnel). Next.js has no "allow all" switch and rejects a bare `*`/`**`; `**.*` matches any host
    // with a dot (localhost is always allowed). Production builds ignore this option.
    allowedDevOrigins: ["**.*"],
    experimental: {
        // Turbopack's on-disk cache is never garbage-collected: it can grow `.next` to several GB and slow
        // builds down. Both `next dev` and `next build` start from scratch.
        turbopackFileSystemCacheForDev: false,
        turbopackFileSystemCacheForBuild: false,
    },
    async redirects() {
        return redirects;
    },
    async headers() {
        const headers =
            process.env.VERCEL_ENV === "production" ? securityHeaders : [...securityHeaders, { key: "X-Robots-Tag", value: "noindex" }];
        return [{ source: "/(.*)", headers }];
    },
};

// i18n: resolves the locale per request in src/i18n/request.ts
const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withNextIntl(nextConfig);
