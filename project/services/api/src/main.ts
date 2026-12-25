import { createServer } from "node:http";
import { createHandler } from "./app.ts";
import { connect, postgresStore } from "./store.ts";

const league = process.env.LEAGUE;
if (!league) {
  console.error("missing required setting LEAGUE");
  process.exit(1);
}

const port = Number(process.env.PORT ?? 8080);
const db = await connect(process.env);

const server = createServer(
  createHandler({
    store: postgresStore(db, league),
    title: process.env.PAGE_TITLE ?? "Score tracker",
    followed: (process.env.FOLLOWED_TEAMS ?? "").split(",").map((t) => t.trim().toUpperCase()).filter(Boolean),
  }),
);

server.listen(port, () => console.log(`api listening on ${port} for league ${league}`));

// Kubernetes sends SIGTERM before it removes the Pod. Finish open requests, then exit.
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down");
  server.close(() => db.end().then(() => process.exit(0)));
});
