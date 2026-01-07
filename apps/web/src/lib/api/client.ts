import type { AppType } from "@tanstack-router-hono-cloudflare/api-types";
import { hc } from "hono/client";

export const client = hc<AppType>("/");
