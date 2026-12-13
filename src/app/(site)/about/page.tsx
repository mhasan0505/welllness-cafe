import type { Metadata } from "next";
import { AboutClient } from "@/components/AboutClient";

export const metadata: Metadata = {
  title: "About Wellness Cafe | A Wellness Ventures Coffee House",
  description:
    "The story of Wellness Cafe: nourishing food, the art of coffee and a calm room in every outlet. A brand of Wellness Ventures, Bangladesh.",
  alternates: { canonical: "https://wellnesscafebd.com/about" },
};

export default function AboutPage() {
  return <AboutClient />;
}
