import type { Metadata } from "next";
import { MenuClient } from "@/components/MenuClient";

export const metadata: Metadata = {
  title: "Menu & Prices | Wellness Cafe Coffee, Bakes & Meals",
  description:
    "The full Wellness Cafe menu with prices in Taka: coffee, iced coffee, frappe, fresh juice, croissants, pastry, sandwiches, wraps and rice bowls.",
  alternates: { canonical: "https://wellnesscafebd.com/menu" },
};

export default function MenuPage() {
  return <MenuClient />;
}
