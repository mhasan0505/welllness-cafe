import type { Metadata } from "next";
import { BlogClient } from "@/components/BlogClient";

export const metadata: Metadata = {
  title: "Blog & Press | Wellness Cafe News and Stories",
  description:
    "Wellness Cafe in the press: features and reviews from The Business Standard and Tinds about our coffee, food and calm cafes in Bangladesh.",
  alternates: { canonical: "https://wellnesscafebd.com/blog" },
};

export default function BlogPage() {
  return <BlogClient />;
}
