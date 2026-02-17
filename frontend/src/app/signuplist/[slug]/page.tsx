"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getEvent, signupForEvent } from "@/lib/api";
import type { Event } from "@/lib/api";

export default function EventSignupPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [event, setEvent] = useState<Event | null | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getEvent(slug)
      .then(setEvent)
      .catch(() => setEvent(null));
  }, [slug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signupForEvent(slug, { name, email: email || undefined });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Błąd zapisu");
    } finally {
      setSubmitting(false);
    }
  }

  if (event === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-white/60">Nie znaleziono wydarzenia.</p>
        <Link href="/signuplist" className="mt-4 inline-block text-white/80 hover:text-white">
          ← Powrót
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <h1 className="mb-6 font-serif text-2xl text-white">
          Zapisano pomyślnie
        </h1>
        <p className="text-white/80">
          Dziękujemy za zapis na &quot;{event.title}&quot;.
        </p>
        <Link
          href="/signuplist"
          className="mt-6 inline-block text-white/80 hover:text-white"
        >
          ← Powrót do listy
        </Link>
      </div>
    );
  }

  const canSignup = event.has_places && event.signups_open;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link
        href="/signuplist"
        className="mb-8 inline-block text-sm text-white/60 hover:text-white"
      >
        ← Zapisy
      </Link>

      <h1 className="mb-2 font-serif text-2xl text-white">{event.title}</h1>
      <p className="mb-6 text-white/70">
        {event.date} · {event.time}
      </p>
      <p
        className={`mb-8 text-sm ${
          event.has_places ? "text-white/70" : "text-red-500"
        }`}
      >
        {event.has_places
          ? `${event.remaining_places} miejsc pozostało`
          : "Brak miejsc"}
      </p>

      {canSignup ? (
        <form onSubmit={handleSubmit} className="max-w-md space-y-4">
          <div>
            <label htmlFor="name" className="mb-1 block text-sm text-white/70">
              Imię i nazwisko lub ksywka *
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-white/20 bg-black px-4 py-3 text-white focus:border-white/50 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-white/70">
              Email (opcjonalnie – powiadomienie)
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-white/20 bg-black px-4 py-3 text-white focus:border-white/50 focus:outline-none"
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="border border-white bg-white px-6 py-3 text-black hover:bg-white/90 disabled:opacity-50"
          >
            {submitting ? "Zapisywanie..." : "Zapisz się"}
          </button>
        </form>
      ) : (
        <p className="text-white/60">
          {!event.has_places
            ? "Brak wolnych miejsc."
            : "Zapisy są zamknięte."}
        </p>
      )}
    </div>
  );
}
