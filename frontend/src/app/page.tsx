"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getNextEvent, getSettings } from "@/lib/api";
import type { Event, SiteSettings } from "@/lib/api";

export default function HomePage() {
  const [nextEvent, setNextEvent] = useState<Event | null | undefined>(
    undefined
  );
  const [settings, setSettings] = useState<SiteSettings | undefined>(
    undefined
  );

  useEffect(() => {
    Promise.all([getNextEvent(), getSettings()])
      .then(([event, s]) => {
        setNextEvent(event ?? null);
        setSettings(s);
      })
      .catch(() => {
        setNextEvent(null);
        setSettings({
          about_text: "",
          contact_phone: "",
          contact_email: "",
          map_embed_url: "",
          directions_text: "",
        });
      });
  }, []);

  if (nextEvent === undefined || settings === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <section id="next-meeting" className="mb-24">
        <h2 className="mb-8 font-serif text-2xl tracking-wide text-white">
          Najbliższe spotkanie
        </h2>
        {nextEvent ? (
          <div className="space-y-6 border-l-2 border-white/20 pl-8">
            <h3 className="font-serif text-xl text-white">
              {nextEvent.title}
            </h3>
            <p className="text-lg text-white/90">
              {nextEvent.date} · {nextEvent.time}
            </p>
            {nextEvent.description && (
              <p className="max-w-2xl text-white/80">
                {nextEvent.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={`/signuplist/${nextEvent.slug}`}
                className={`inline-block border px-6 py-3 text-sm ${
                  nextEvent.has_places && nextEvent.signups_open
                    ? "border-white bg-white text-black hover:bg-white/90"
                    : "pointer-events-none border-white/30 text-white/50"
                }`}
              >
                {nextEvent.has_places && nextEvent.signups_open
                  ? "Zapisz się"
                  : nextEvent.has_places
                    ? "Zapisy zamknięte"
                    : "Brak miejsc"}
              </Link>
              <span
                className={`text-sm ${
                  nextEvent.has_places ? "text-white/70" : "text-red-500"
                }`}
              >
                {nextEvent.has_places
                  ? `${nextEvent.remaining_places} miejsc pozostało`
                  : "Brak miejsc"}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-white/60">Brak zaplanowanych spotkań.</p>
        )}
      </section>

      <section id="about" className="mb-24">
        <h2 className="mb-8 font-serif text-2xl tracking-wide text-white">
          O nas
        </h2>
        <div className="prose prose-invert max-w-2xl">
          <p className="whitespace-pre-wrap text-white/80">
            {settings?.about_text || "Brak opisu."}
          </p>
        </div>
      </section>

      <section id="contact" className="mb-24">
        <h2 className="mb-8 font-serif text-2xl tracking-wide text-white">
          Kontakt i dojazd
        </h2>
        <div className="space-y-6">
          {settings?.contact_phone && (
            <p className="text-white/80">
              Tel:{" "}
              <a
                href={`tel:${settings.contact_phone}`}
                className="text-white hover:underline"
              >
                {settings?.contact_phone}
              </a>
            </p>
          )}
          {settings?.contact_email && (
            <p className="text-white/80">
              Email:{" "}
              <a
                href={`mailto:${settings.contact_email}`}
                className="text-white hover:underline"
              >
                {settings?.contact_email}
              </a>
            </p>
          )}
          {settings?.directions_text && (
            <p className="whitespace-pre-wrap text-white/80">
              {settings?.directions_text}
            </p>
          )}
          {settings?.map_embed_url && (
            <div className="aspect-video w-full max-w-2xl overflow-hidden">
              <iframe
                src={settings?.map_embed_url || ""}
                title="Mapa dojazdu"
                className="h-full w-full"
                allowFullScreen
                loading="lazy"
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
