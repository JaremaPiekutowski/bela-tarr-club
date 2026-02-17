"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { getPost } from "@/lib/api";
import type { Post } from "@/lib/api";

export default function PostDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [post, setPost] = useState<Post | null | undefined>(undefined);

  useEffect(() => {
    getPost(slug)
      .then(setPost)
      .catch(() => setPost(null));
  }, [slug]);

  if (post === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-pulse border-2 border-white/30 border-t-white" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-white/60">Nie znaleziono wpisu.</p>
        <Link href="/events" className="mt-4 inline-block text-white/80 hover:text-white">
          ← Powrót
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <Link
        href="/events"
        className="mb-8 inline-block text-sm text-white/60 hover:text-white"
      >
        ← Wydarzyło się
      </Link>
      <article>
        <h1 className="mb-2 font-serif text-3xl tracking-wide text-white">
          {post.title}
        </h1>
        <p className="mb-8 text-white/50">{post.date}</p>
        {post.image_url && (
          <div className="relative mb-8 aspect-video w-full overflow-hidden">
            <Image
              src={post.image_url}
              alt={post.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}
        <div className="prose prose-invert max-w-2xl">
          <p className="whitespace-pre-wrap text-white/80">{post.content}</p>
        </div>
        {post.event_slug && (
          <Link
            href={`/signuplist/${post.event_slug}`}
            className="mt-8 inline-block border border-white bg-white px-6 py-3 text-black hover:bg-white/90"
          >
            Zapisz się
          </Link>
        )}
      </article>
    </div>
  );
}
