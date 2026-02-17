const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://localhost:8000");

export interface SiteSettings {
  about_text: string;
  contact_phone: string;
  contact_email: string;
  map_embed_url: string;
  directions_text: string;
}

export interface Event {
  slug: string;
  title: string;
  description?: string;
  date: string;
  time: string;
  max_places: number;
  remaining_places: number;
  has_places: boolean;
  signups_open?: boolean;
}

export interface Post {
  slug: string;
  title: string;
  content?: string;
  content_preview?: string;
  date: string;
  image?: string;
  image_url?: string | null;
  event_slug?: string | null;
}

export interface PostsResponse {
  results: Post[];
  count: number;
  page: number;
  per_page: number;
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  if (typeof window !== "undefined") {
    const password = sessionStorage.getItem("site_password");
    if (password) {
      (headers as Record<string, string>)["X-Site-Password"] = password;
    }
  }
  return headers;
}

async function fetchApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...headers,
      ...options.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error((err as { detail?: string }).detail || "Request failed");
  }
  if (res.status === 204 || res.headers.get("content-length") === "0") {
    return undefined as T;
  }
  return res.json();
}

export async function auth(password: string): Promise<{ ok: boolean }> {
  const res = await fetch(`${API_URL}/api/auth/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error((data as { detail?: string }).detail || "Auth failed");
  if (data.ok && typeof window !== "undefined") {
    sessionStorage.setItem("site_authenticated", "1");
    sessionStorage.setItem("site_password", password);
  }
  return data;
}

export async function getSettings(): Promise<SiteSettings> {
  return fetchApi<SiteSettings>("/settings/");
}

export async function getNextEvent(): Promise<Event | null> {
  const data = await fetchApi<Event | null>("/events/next/");
  return data;
}

export async function getEvents(): Promise<Event[]> {
  return fetchApi<Event[]>("/events/");
}

export async function getEvent(slug: string): Promise<Event> {
  return fetchApi<Event>(`/events/${slug}/`);
}

export async function signupForEvent(
  slug: string,
  data: { name: string; email?: string }
): Promise<{ name: string; email?: string }> {
  return fetchApi(`/events/${slug}/signup/`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getPosts(page = 1): Promise<PostsResponse> {
  return fetchApi<PostsResponse>(`/posts/?page=${page}`);
}

export async function getPost(slug: string): Promise<Post> {
  return fetchApi<Post>(`/posts/${slug}/`);
}
