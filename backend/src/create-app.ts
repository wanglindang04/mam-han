import "reflect-metadata";
import { ConsoleLogger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { configureHttp } from "./common/http";
import { readConfig } from "./config";

/** Tùy chọn khởi tạo Nest dùng chung cho main.ts (chạy thật, Vercel) và test. */
export function appOptions(config: ReturnType<typeof readConfig>) {
  return {
    bodyParser: false,
    abortOnError: false,
    logger: config.NODE_ENV === "test" ? (false as const) : new ConsoleLogger({ json: true }),
  };
}

/** Middleware, prefix, validation và OpenAPI (ngoài production). */
export function configureApp(app: NestExpressApplication, config: ReturnType<typeof readConfig>) {
  configureHttp(app, config);
  if (config.NODE_ENV !== "production") {
    const api = new DocumentBuilder().setTitle("Mầm Hán API").setVersion("1")
      .addCookieAuth("mam_han_session").build();
    SwaggerModule.setup("docs", app, () => SwaggerModule.createDocument(app, api), {
      ui: false,
      jsonDocumentUrl: "/docs/openapi.json",
      yamlDocumentUrl: "/docs/openapi.yaml",
    });
  }
  return app;
}

/** Dựng app đầy đủ, chưa listen (test tích hợp). */
export async function createApp() {
  const config = readConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, appOptions(config));
  return configureApp(app, config);
}
