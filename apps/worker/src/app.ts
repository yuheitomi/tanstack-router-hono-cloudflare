import { Hono } from "hono";

import { testRoute } from "./routes";

const app = new Hono<{ Bindings: CloudflareBindings }>().basePath("/api").route("/", testRoute);

export type AppType = typeof app;
export default app;
