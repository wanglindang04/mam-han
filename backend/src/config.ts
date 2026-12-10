import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  MIGRATION_DATABASE_URL: z.union([z.url({ protocol: /^postgres(ql)?$/ }), z.literal("")]).optional(),
  WEB_ORIGIN: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:3000"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
});

export function readConfig() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const keys = parsed.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Invalid API configuration: ${keys.join(", ")}`);
  }

  const config = parsed.data;
  const webOrigin = new URL(config.WEB_ORIGIN);
  if (webOrigin.origin !== config.WEB_ORIGIN) {
    throw new Error("WEB_ORIGIN must be an origin without a path or trailing slash.");
  }
  if (config.NODE_ENV === "production" && webOrigin.protocol !== "https:") {
    throw new Error("WEB_ORIGIN must use HTTPS in production.");
  }
  return config;
}
