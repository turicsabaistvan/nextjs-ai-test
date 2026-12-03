import type { Metadata } from "next";

import ImpresszumContent from "@/components/pages/ImpresszumContent";

export const metadata: Metadata = {
  title: "Impresszum",
  description:
    "A turicsaba.hu weboldal szolgáltatójának és üzemeltetőjének adatai, valamint a tárhelyszolgáltató információk.",
};

export default function ImpresszumPage() {
  return <ImpresszumContent />;
}
