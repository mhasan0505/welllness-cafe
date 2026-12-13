import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "Wellness Cafe | Coffee Shop in Dhaka · Dhanmondi Open 24/7",
  description:
    "Wellness Cafe is a calm coffee house in Bangladesh. Espresso, iced coffee, fresh bakes and meals. Dhanmondi is open 24 hours. Order on foodpanda.",
  alternates: { canonical: "https://wellnesscafebd.com/" },
};

export default function HomePage() {
  return <HomeClient />;
}
