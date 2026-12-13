import "@/styles/site.css";
import "@/styles/lightbox.css";
import "@/styles/theme-60-30-10.css";
import { CmsProvider } from "@/lib/cms";
import { SiteShell } from "@/components/SiteShell";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CmsProvider>
      <SiteShell>{children}</SiteShell>
    </CmsProvider>
  );
}
