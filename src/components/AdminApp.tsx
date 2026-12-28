"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { Permission } from "@/lib/auth";
import { EventsAdmin } from "./admin/EventsAdmin";
import { GalleriesAdmin } from "./admin/GalleriesAdmin";
import { MediaAdmin, MinistriesAdmin, ServeAdmin } from "./admin/RecordsAdmin";
import { AccountsAdmin, BackupsAdmin, ContentAdmin, ImagesAdmin, NotesAdmin, SubmissionsAdmin } from "./admin/SiteAdmin";
import { NotifyContext } from "./admin/ui";

const SECTIONS: { id: string; label: string; permission: Permission }[] = [
  { id: "notes", label: "Review notes", permission: "content" },
  { id: "content", label: "Page content", permission: "content" },
  { id: "images", label: "Images", permission: "content" },
  { id: "events", label: "Events", permission: "content" },
  { id: "galleries", label: "Year in Review", permission: "content" },
  { id: "ministries", label: "Ministries", permission: "content" },
  { id: "media", label: "Media", permission: "content" },
  { id: "serve", label: "Serve", permission: "content" },
  { id: "submissions", label: "Submissions", permission: "submissions" },
  { id: "accounts", label: "Accounts", permission: "accounts" },
  { id: "backups", label: "Backups", permission: "backups" },
];

export function AdminApp({ user, permissions }: { user: { id: string; email: string; role: string }; permissions: Permission[] }) {
  const sections = SECTIONS.filter((s) => permissions.includes(s.permission));
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [notice, setNotice] = useState<{ message: string; kind: "success" | "error" } | null>(null);
  const notify = useCallback((message: string, kind: "success" | "error" = "success") => setNotice({ message, kind }), []);
  const section = sections.find((s) => s.id === active);

  return (
    <NotifyContext.Provider value={notify}>
      <div className="admin-shell">
        <nav className="admin-nav" aria-label="Admin">
          <img className="footer-logo" src="/images/logo.png" alt="The Summit Church" />
          <p className="admin-user">{user.email}<br />{user.role}</p>
          {sections.map((s) => (
            <button key={s.id} type="button" aria-current={s.id === active ? "page" : undefined} onClick={() => { setActive(s.id); setNotice(null); }}>
              {s.label}
            </button>
          ))}
          <hr />
          <Link href="/">View website</Link>
          <button type="button" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); window.location.href = "/admin/login"; }}>Sign out</button>
        </nav>
        <main className="admin-main">
          <h1>{section?.label}</h1>
          {notice ? <p className={notice.kind} role={notice.kind === "error" ? "alert" : "status"}>{notice.message}</p> : null}
          {active === "notes" ? <NotesAdmin /> : null}
          {active === "content" ? <ContentAdmin /> : null}
          {active === "images" ? <ImagesAdmin /> : null}
          {active === "events" ? <EventsAdmin /> : null}
          {active === "galleries" ? <GalleriesAdmin /> : null}
          {active === "ministries" ? <MinistriesAdmin /> : null}
          {active === "media" ? <MediaAdmin /> : null}
          {active === "serve" ? <ServeAdmin /> : null}
          {active === "submissions" ? <SubmissionsAdmin /> : null}
          {active === "accounts" ? <AccountsAdmin me={user.id} /> : null}
          {active === "backups" ? <BackupsAdmin /> : null}
        </main>
      </div>
    </NotifyContext.Provider>
  );
}
