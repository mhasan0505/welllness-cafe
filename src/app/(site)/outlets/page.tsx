import type { Metadata } from "next";
import { OutletsClient } from "@/components/OutletsClient";

export const metadata: Metadata = {
  title: "Wellness Cafe Outlets in Dhaka, Chattogram, Khulna & Sylhet",
  description:
    "Find a Wellness Cafe near you in Dhaka, Narayanganj, Chattogram, Khulna and Sylhet. Addresses, hours, directions and foodpanda links.",
  alternates: { canonical: "https://wellnesscafebd.com/outlets" },
};

export default function OutletsPage() {
  return <OutletsClient />;
}
