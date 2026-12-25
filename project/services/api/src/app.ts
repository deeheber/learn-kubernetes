import type { IncomingMessage, ServerResponse } from "node:http";
import { renderPage } from "./page.ts";
import type { Store } from "./store.ts";

export interface AppOptions {
  store: Store;
  title: string;
  followed: string[];
}

function send(res: ServerResponse, status: number, type: string, body: string): void {
  res.writeHead(status, { "content-type": type, "cache-control": "no-store" });
  res.end(body);
}

const json = (res: ServerResponse, status: number, body: unknown) =>
  send(res, status, "application/json; charset=utf-8", JSON.stringify(body));

export function createHandler(opts: AppOptions) {
  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    const path = new URL(req.url ?? "/", "http://localhost").pathname;

    try {
      if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "method not allowed" });

      // Liveness: the process is up. It deliberately doesn't touch the database.
      if (path === "/healthz") return json(res, 200, { ok: true });

      // Readiness: this Pod can serve real requests right now.
      if (path === "/readyz") {
        const ready = await opts.store.ready();
        return json(res, ready ? 200 : 503, { ready });
      }

      if (path === "/api/games") {
        const [finals, upcoming] = await Promise.all([opts.store.recentFinals(20), opts.store.upcoming(20)]);
        return json(res, 200, { finals, upcoming });
      }

      if (path === "/api/standings") return json(res, 200, { standings: await opts.store.standings() });

      if (path === "/") {
        const [finals, upcoming, standings] = await Promise.all([
          opts.store.recentFinals(10), opts.store.upcoming(8), opts.store.standings(),
        ]);
        return send(res, 200, "text/html; charset=utf-8",
          renderPage({ title: opts.title, followed: opts.followed, finals, upcoming, standings }));
      }

      return json(res, 404, { error: "not found" });
    } catch (err) {
      console.error(`${req.method} ${path} failed:`, err instanceof Error ? err.message : err);
      return json(res, 500, { error: "internal error" });
    }
  };
}
