/**
 * The only way the worker talks to the outside world. It calls one host, the
 * one in FEED_BASE_URL, and refuses redirects so a response can't send it
 * somewhere else.
 */
export async function getJson(base: URL, params: Record<string, string>, timeoutMs = 10_000): Promise<unknown> {
  const url = new URL(base);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  if (url.host !== base.host) throw new Error("refusing to call a host other than the configured feed");

  const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`feed answered ${res.status} for view=${params.view ?? "?"}`);
  return parseFeedBody(await res.text());
}

/** Some feed views wrap their JSON in parentheses. */
export function parseFeedBody(body: string): unknown {
  const text = body.trim();
  const unwrapped = text.startsWith("(") && text.endsWith(")") ? text.slice(1, -1) : text;
  return JSON.parse(unwrapped);
}
