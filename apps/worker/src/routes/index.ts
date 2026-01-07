import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import * as z from "zod/v4";

const testRoute = new Hono<{ Bindings: CloudflareBindings }>()
  .get("/health", (c) => {
    return c.json({ status: "ok" });
  })
  .get("/message", (c) => {
    return c.json({ message: "Hello Hono! (Cloudflare)" });
  })
  .post("/echo", zValidator("json", z.object({ message: z.string() })), async (c) => {
    const body = c.req.valid("json");
    return c.json({ message: body.message });
  });

export { testRoute };
