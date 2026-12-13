import type { Metadata } from "next";
import { ContactClient } from "@/components/ContactClient";

export const metadata: Metadata = {
  title: "Contact Wellness Cafe | Hotline +880 1766-663333",
  description:
    "Contact Wellness Cafe: hotline +880 1766-663333, email, outlet addresses, cake orders and head office in Dhanmondi, Dhaka.",
  alternates: { canonical: "https://wellnesscafebd.com/contact" },
};

export default function ContactPage() {
  return <ContactClient />;
}
