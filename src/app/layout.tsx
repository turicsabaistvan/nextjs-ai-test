import type { Metadata } from "next";
import type { ReactNode } from "react";

import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollToTop from "@/components/ScrollToTop";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { DEFAULT_THEME, THEME_INIT_SCRIPT } from "@/lib/theme";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Túri Csaba — QA Test Automation Engineer",
    template: "%s | Túri Csaba",
  },
  description:
    "Túri Csaba QA Test Automation Engineer, DevOps & AI Automation Specialist Szegedről. Teszt automatizálás, felhő, CI/CD és AI munkafolyamatok.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html data-theme={DEFAULT_THEME} lang="hu" suppressHydrationWarning>
      <head>
        {/* Applies the saved or system theme before the first paint so there
            is no flash of the wrong theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen flex flex-col">
        <LanguageProvider>
          <ThemeProvider>
            <Navbar />
            <CookieConsent />
            <main className="flex-1">{children}</main>
            <Footer />
            <ScrollToTop />
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
