import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";
import { CHURCH } from "@/lib/church";
import { getContent } from "@/lib/content";
import { absolute, churchSchema } from "@/lib/seo";

export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export type Share = { title: string; description: string; path: string; image?: string };

export async function PublicShell({ children, share }: { children: React.ReactNode; share?: Share }) {
  const content = await getContent();
  const site = process.env.SITE_URL?.trim();
  const image = share?.image || "/og.jpg";
  const imageUrl = site ? absolute(image) : image;
  return (
    <>
      {share ? (
        <>
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content={CHURCH.name} />
          <meta property="og:title" content={share.title} />
          <meta property="og:description" content={share.description} />
          {site ? <meta property="og:url" content={absolute(share.path)} /> : null}
          <meta property="og:image" content={imageUrl} />
          {image === "/og.jpg" ? (
            <>
              <meta property="og:image:type" content="image/jpeg" />
              <meta property="og:image:width" content="1200" />
              <meta property="og:image:height" content="630" />
            </>
          ) : null}
          <meta property="og:image:alt" content={share.title} />
          <meta name="twitter:card" content="summary_large_image" />
          <meta name="twitter:title" content={share.title} />
          <meta name="twitter:description" content={share.description} />
          <meta name="twitter:image" content={imageUrl} />
        </>
      ) : null}
      <JsonLd data={churchSchema} />
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter mission={content.footer_mission || content.mission || ""} />
    </>
  );
}
