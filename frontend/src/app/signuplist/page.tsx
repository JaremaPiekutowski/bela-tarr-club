"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getEvents } from "@/lib/api";
import type { Event } from "@/lib/api";

export default function SignupListPage() {
  const [events, setEvents] = useState<Event[] | undefined>(undefined);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch(() => setEvents([]));
  }, []);

  if (events === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-12 font-serif text-3xl tracking-wide text-white">
        Zapisy
      </h1>

      {events.length === 0 ? (
        <p className="text-white/60">Brak wydarzeń z otwartymi zapisami.</p>
      ) : (
        <ul className="space-y-6">
          {events.map((event) => (
            <li key={event.slug} className="border-b border-white/10 pb-6">
              <Link
                href={`/signuplist/${event.slug}`}
                className="group block hover:text-white/90"
              >
                <h2 className="font-serif text-xl text-white">
                  {event.title}
                </h2>
                <p className="mt-1 text-white/70">
                  {event.date} · {event.time}
                </p>
                <span
                  className={`mt-2 inline-block text-sm ${
                    event.has_places ? "text-white/70" : "text-red-500"
                  }`}
                >
                  {event.has_places
                    ? `${event.remaining_places} miejsc pozostało`
                    : "Brak miejsc"}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
