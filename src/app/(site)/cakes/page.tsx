import type { Metadata } from "next";
import { CakesClient } from "@/components/CakesClient";

export const metadata: Metadata = {
  title: "Order Cakes Online in Dhaka | Wellness Cafe Cake Menu",
  description:
    "Order birthday and celebration cakes from Wellness Cafe: Black Forest, Red Velvet, cheesecakes and more in 1 kg and 0.5 kg, with your message.",
  alternates: { canonical: "https://wellnesscafebd.com/cakes" },
};

export default function CakesPage() {
  return <CakesClient />;
}
