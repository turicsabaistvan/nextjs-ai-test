import type { Metadata } from "next";

import PrivacyContent from "@/components/pages/PrivacyContent";

export const metadata: Metadata = {
  title: "Adatkezelési tájékoztató",
  description:
    "Tájékoztató a turicsaba.hu weboldal kapcsolatfelvételi űrlapján keresztül megadott személyes adatok kezeléséről.",
};

export default function PrivacyPage() {
  return <PrivacyContent />;
}
