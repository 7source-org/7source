import localFont from "next/font/local";

// Manrope, the 7Source brand's only family, self-hosted from the brand kit (SIL Open Font License) so builds need no
// network. `--font-manrope` is the variable theme.css reads.
export const fontSans = localFont({
    src: "../fonts/Manrope-Variable.ttf",
    weight: "200 800",
    display: "swap",
    variable: "--font-manrope",
});
