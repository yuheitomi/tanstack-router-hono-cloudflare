import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import * as z from "zod/v4";

const app = new Hono<{ Bindings: CloudflareBindings }>()
  .basePath("/api")
  .get("/health", (c) => {
    return c.json({ status: "ok" });
  })
  .get("/message", (c) => {
    return c.text("Hello Hono! (Cloudflare)");
  })
  .post("/echo", zValidator("json", z.object({ message: z.string() })), async (c) => {
    const body = c.req.valid("json");
    return c.json({ message: body.message });
  });

export type AppType = typeof app;
export default app;
