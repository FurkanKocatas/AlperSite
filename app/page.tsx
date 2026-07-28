import type { Metadata } from "next";
import SemikonExperience from "./semikon-experience";

export const metadata: Metadata = {
  title: "Semikon Elektronik | Fikrinizi Akıma Dönüştürüyoruz",
  description:
    "Elektronik AR-GE, özel PCB tasarımı, prototipleme ve seri üretim için uçtan uca mühendislik.",
};

export default function Home() {
  return <SemikonExperience />;
}
