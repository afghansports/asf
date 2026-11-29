import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@/components/layout/analytics";
import { PwaRegister } from "@/components/layout/pwa-register";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { AutoTranslate } from "@/components/i18n/auto-translate";
import { SUPPORTED_LOCALES } from "@/lib/i18n/messages";
/* Fonts are bundled from npm (@fontsource) instead of next/font/google, so
   builds never depend on reaching Google Fonts. Same families and weights as
   before; globals.css maps them to --font-playfair, --font-barlow, etc.
   Vazirmatn is the Dari/Pashto body face; Amiri (Dari) and Markazi Text
   (Pashto) are the RTL heading faces, wired up under :lang() in globals.css. */
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/playfair-display/900.css";
import "@fontsource/playfair-display/900-italic.css";
import "@fontsource/barlow-condensed/400.css";
import "@fontsource/barlow-condensed/600.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/dm-sans/300.css";
import "@fontsource/dm-sans/400.css";
import "@fontsource/dm-sans/500.css";
import "@fontsource/dm-sans/600.css";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/600.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/vazirmatn/800.css";
import "@fontsource/vazirmatn/900.css";
import "@fontsource/amiri/400.css";
import "@fontsource/amiri/700.css";
import "@fontsource/markazi-text/500.css";
import "@fontsource/markazi-text/600.css";
import "@fontsource/markazi-text/700.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Afghan Sports Federation",
    template: "%s | Afghan Sports Federation",
  },
  description:
    "Afghan Sports Federation. Building community through sports excellence since 1998.",
  openGraph: {
    title: "Afghan Sports Federation",
    description:
      "Building community through sports excellence since 1998.",
    type: "website",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Read locale cookie so the initial HTML has the right `lang` + `dir`. The
  // <LocaleSwitcher /> writes this cookie on change.
  const cookieLocale = cookies().get("asf_locale")?.value;
  const localeMeta = SUPPORTED_LOCALES.find((l) => l.code === cookieLocale);
  const lang = localeMeta?.code ?? "en";
  const dir = localeMeta?.rtl ? "rtl" : "ltr";

  return (
    <html
      lang={lang}
      dir={dir}
      suppressHydrationWarning
    >
      <body className="antialiased font-body bg-asf-off text-asf-text overflow-x-hidden">
        <ThemeProvider>
          {children}
          <Toaster richColors position="top-right" />
          <Analytics />
          <PwaRegister />
          <AutoTranslate />
        </ThemeProvider>
      </body>
    </html>
  );
}
