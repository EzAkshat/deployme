import "server-only";

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getRequestSite } from "./request-site";
import { SESSION_COOKIE_NAME } from "./session-cookie";

export async function forwardUploadRequest(
  backendPath: string,
  request: Request,
  options?: {
    method?: string;
    body?: BodyInit | null;
    customHeaders?: Record<string, string>;
  },
): Promise<Response> {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return NextResponse.json(
      { ok: false, error: { message: "BACKEND_URL is not configured." } },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const session = cookieStore.get(SESSION_COOKIE_NAME);
  if (!session) {
    return NextResponse.json(
      { ok: false, error: { message: "Unauthorized. Please sign in." } },
      { status: 401 },
    );
  }

  const site = await getRequestSite();
  const base = new URL(backendUrl);
  const destination = new URL(backendPath, base);

  if (!backendPath.startsWith("/") || destination.origin !== base.origin) {
    return NextResponse.json(
      { ok: false, error: { message: "Invalid backend upload path." } },
      { status: 400 },
    );
  }

  const headers = new Headers();
  headers.set(
    "Cookie",
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(session.value)}`,
  );
  headers.set("Origin", site.origin);
  headers.set("Accept", "application/json");

  if (options?.customHeaders) {
    for (const [key, value] of Object.entries(options.customHeaders)) {
      headers.set(key, value);
    }
  }

  try {
    const upstream = await fetch(destination, {
      method: options?.method ?? request.method,
      headers,
      body: options?.body,
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(60_000),
    });

    const contentType = upstream.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const data = await upstream.json().catch(() => null);
      return NextResponse.json(data, { status: upstream.status });
    }

    const text = await upstream.text().catch(() => "");
    return new Response(text, {
      status: upstream.status,
      headers: { "Content-Type": contentType || "text/plain" },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Backend unreachable";
    return NextResponse.json(
      { ok: false, error: { message: `Upload service error: ${message}` } },
      { status: 503 },
    );
  }
}
