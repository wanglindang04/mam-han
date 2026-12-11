import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  MIGRATION_DATABASE_URL: z
    .union([z.url({ protocol: /^postgres(ql)?$/ }), z.literal("")])
    .optional(),
  WEB_ORIGIN: z.url({ protocol: /^https?$/ }).default("http://127.0.0.1:57100"),
  PORT: z.coerce.number().int().min(1).max(65535).default(57200),
  DB_POOL_MAX: z.coerce.number().int().min(1).max(50).default(10),
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  SMTP_URL: z
    .union([z.url({ protocol: /^smtps?$/ }), z.literal("")])
    .optional(),
  MAIL_FROM: z.string().max(254).optional(),
  AUTH_ENCRYPTION_KEY: z
    .string()
    .transform((value) => value || undefined)
    .optional(),
  AUTH_REQUIRE_VERIFIED_EMAIL: z.enum(["true", "false"]).optional(),
  CONSENT_REQUIRED: z.enum(["true", "false"]).optional(),
  ADMIN_MFA_REQUIRED: z.enum(["true", "false"]).default("false"),
  /** Bí mật Vercel Cron gửi trong header Authorization; bỏ trống thì endpoint cron bị tắt. */
  CRON_SECRET: z.string().min(16).optional(),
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
    throw new Error(
      "WEB_ORIGIN must be an origin without a path or trailing slash.",
    );
  }
  if (config.NODE_ENV === "production" && webOrigin.protocol !== "https:") {
    throw new Error("WEB_ORIGIN must use HTTPS in production.");
  }
  if (
    config.AUTH_ENCRYPTION_KEY &&
    Buffer.from(config.AUTH_ENCRYPTION_KEY, "base64").length !== 32
  )
    throw new Error("AUTH_ENCRYPTION_KEY must encode exactly 32 bytes.");
  if (
    config.NODE_ENV === "production" &&
    config.AUTH_ENCRYPTION_KEY === undefined
  )
    throw new Error("AUTH_ENCRYPTION_KEY is required in production.");
  if (
    config.NODE_ENV === "production" &&
    config.AUTH_REQUIRE_VERIFIED_EMAIL !== "false" &&
    (!config.SMTP_URL || !config.MAIL_FROM)
  )
    throw new Error(
      "Email delivery configuration is required when verification is enforced.",
    );
  return config;
}

/**
 * Origin được gọi API có cookie: WEB_ORIGIN, cộng các domain Vercel tự cấp cho bản deploy này
 * (production, nhánh, từng bản preview) khi chạy trên Vercel.
 */
export function allowedOrigins(config: ReturnType<typeof readConfig>) {
  const vercelHosts = process.env.VERCEL === "1"
    ? [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
    : [];
  const origins = vercelHosts.filter((host): host is string => Boolean(host)).map((host) => `https://${host}`);
  return [...new Set([config.WEB_ORIGIN, ...origins])];
}

export function identityPolicy() {
  const config = readConfig();
  return {
    requireVerifiedEmail:
      config.AUTH_REQUIRE_VERIFIED_EMAIL === "true" ||
      (config.NODE_ENV === "production" &&
        config.AUTH_REQUIRE_VERIFIED_EMAIL !== "false"),
    requireConsent:
      config.CONSENT_REQUIRED === "true" ||
      (config.NODE_ENV === "production" && config.CONSENT_REQUIRED !== "false"),
    requireAdminMfa: config.ADMIN_MFA_REQUIRED === "true",
  };
}
