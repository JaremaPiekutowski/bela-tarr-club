"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getPosts } from "@/lib/api";
import type { PostsResponse } from "@/lib/api";

export default function EventsPage() {
  const [data, setData] = useState<PostsResponse | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getPosts(page)
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading && !data) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-white/60">Nie udało się załadować wpisów.</p>
      </div>
    );
  }

  const totalPages = Math.ceil(data.count / data.per_page);

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="mb-12 font-serif text-3xl tracking-wide text-white">
        Wydarzyło się
      </h1>

      <div className="space-y-12">
        {data.results.map((post) => (
          <article
            key={post.slug}
            className="border-b border-white/10 pb-12 last:border-0"
          >
            <Link href={`/events/${post.slug}`} className="group block">
              <h2 className="mb-2 font-serif text-xl text-white group-hover:text-white/90">
                {post.title}
              </h2>
              <p className="mb-4 text-sm text-white/50">{post.date}</p>
              {post.image_url && (
                <div className="relative mb-4 aspect-video w-full max-w-2xl overflow-hidden">
                  <Image
                    src={post.image_url}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 672px"
                  />
                </div>
              )}
              <p className="text-white/80">{post.content_preview}</p>
            </Link>
            {post.event_slug && (
              <Link
                href={`/signuplist/${post.event_slug}`}
                className="mt-4 inline-block border border-white px-4 py-2 text-sm text-white hover:bg-white hover:text-black"
              >
                Zapisz się
              </Link>
            )}
          </article>
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="mt-12 flex gap-4">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="border border-white/30 px-4 py-2 text-white/80 hover:border-white hover:text-white disabled:opacity-50"
          >
            Poprzednia
          </button>
          <span className="flex items-center px-4 text-white/60">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="border border-white/30 px-4 py-2 text-white/80 hover:border-white hover:text-white disabled:opacity-50"
          >
            Następna
          </button>
        </nav>
      )}
    </div>
  );
}
