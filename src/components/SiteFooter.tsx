import Link from "next/link";
import { CHURCH, NAV } from "@/lib/church";

export function SiteFooter({ mission }: { mission: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        <div>
          <img className="footer-logo" src="/images/logo.png" alt="The Summit Church" />
          <p>{mission}</p>
        </div>
        <div>
          <h2>Visit</h2>
          <p>
            {CHURCH.addressLine}
            <br />
            {CHURCH.cityLine}
          </p>
          <p>
            <a href={CHURCH.phoneHref}>{CHURCH.phone}</a>
            <br />
            <a href={`mailto:${CHURCH.email}`}>{CHURCH.email}</a>
          </p>
          <p>{CHURCH.sunday}</p>
        </div>
        <div>
          <h2>Explore</h2>
          <div className="footer-links">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
            <Link href="/visit">Plan Your Visit</Link>
            <Link href="/year-in-review">Year in Review</Link>
            <a href={CHURCH.facebook}>Facebook</a>
            <a href={CHURCH.instagram}>Instagram</a>
            <a href={CHURCH.youtubeChannel}>YouTube</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
