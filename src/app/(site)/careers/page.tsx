import type { Metadata } from "next";
import { CareersClient } from "@/components/CareersClient";

export const metadata: Metadata = {
  title: "Careers at Wellness Cafe | Cafe Jobs in Bangladesh",
  description:
    "Work with Wellness Cafe. See open roles and how to send your CV to join our baristas and cafe team in Bangladesh.",
  alternates: { canonical: "https://wellnesscafebd.com/careers" },
};

export default function CareersPage() {
  return <CareersClient />;
}
