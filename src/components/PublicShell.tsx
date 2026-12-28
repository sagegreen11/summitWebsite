import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { getContent } from "@/lib/content";

export async function PublicShell({ children }: { children: React.ReactNode }) {
  const content = await getContent();
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter mission={content.footer_mission || content.mission || ""} />
    </>
  );
}
