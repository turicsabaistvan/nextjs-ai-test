import type { Metadata } from "next";
import type { ReactNode } from "react";

import CookieConsent from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ScrollReveal from "@/components/ScrollReveal";
import { LanguageProvider } from "@/context/LanguageContext";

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
    <html lang="hu">
      <body className="min-h-screen flex flex-col">
        <LanguageProvider>
          <Navbar />
          <CookieConsent />
          <main className="flex-1">{children}</main>
          <Footer />
          <ScrollReveal />
        </LanguageProvider>
      </body>
    </html>
  );
}
