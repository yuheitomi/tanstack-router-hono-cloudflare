import { Hono } from "hono";

import apiApp from "./app";

const app = new Hono<{ Bindings: CloudflareBindings }>();
app.route("/", apiApp);

app.get("*", async (c) => {
  const res = await c.env.ASSETS.fetch(c.req.raw);
  if (res.status === 404) {
    return c.env.ASSETS.fetch(new Request(new URL("/index.html", c.req.url)));
  }
  return res;
});

export default app;
