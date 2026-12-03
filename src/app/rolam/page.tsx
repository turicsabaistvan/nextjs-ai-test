import type { Metadata } from "next";

import AboutContent from "@/components/pages/AboutContent";

export const metadata: Metadata = {
  title: "Rólam",
  description:
    "Túri Csaba független, B2B számlaképes IT vállalkozó Szegeden, 8+ év QA és szoftvertesztelési tapasztalattal.",
};

export default function AboutPage() {
  return <AboutContent />;
}
