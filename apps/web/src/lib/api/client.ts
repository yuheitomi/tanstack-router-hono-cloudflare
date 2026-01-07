import type { AppType } from "@tanstack-app/api-types";
import { hc } from "hono/client";

export const client = hc<AppType>("/");
