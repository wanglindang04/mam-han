// Điểm chạy của API (npm start và Vercel). Vercel chỉ nhận file vào có import "@nestjs/core"
// và gọi app.listen(), nên việc tạo app nằm ngay tại đây.
import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { appOptions, configureApp } from "./create-app";
import { readConfig } from "./config";

async function main() {
  const config = readConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, appOptions(config));
  configureApp(app, config);
  app.enableShutdownHooks();
  await app.listen(config.PORT, config.NODE_ENV === "production" ? "0.0.0.0" : "127.0.0.1");
}

void main().catch((error: unknown) => {
  console.error("API failed to start.", error instanceof Error ? error.message : "");
  process.exitCode = 1;
});
