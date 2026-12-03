import type { Metadata } from "next";

import ContactContent from "@/components/pages/ContactContent";

export const metadata: Metadata = {
  title: "Kapcsolat",
  description:
    "Lépj kapcsolatba Túri Csabával e-mailben, telefonon vagy az űrlapon keresztül.",
};

export default function ContactPage() {
  return <ContactContent />;
}
