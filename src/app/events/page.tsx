import type { Metadata } from "next";
import { CalendarApp } from "@/components/CalendarApp";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Events",
  description: "Calendar of events at The Summit Church in Hackensack, NJ.",
};

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const { event } = await searchParams;
  return (
    <PublicShell>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker">Calendar</p>
          <h1>Events</h1>
          <p>Browse the church calendar by day, week, or month. Select an event to see details, the flyer, and calendar links.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap">
          <CalendarApp initialEventId={event} />
        </div>
      </section>
    </PublicShell>
  );
}
