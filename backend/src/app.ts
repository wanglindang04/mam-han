import "reflect-metadata";
import { ConsoleLogger } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { AppModule } from "./app.module";
import { configureHttp } from "./common/http";
import { readConfig } from "./config";

export async function createApp() {
  const config = readConfig();
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bodyParser: false,
    abortOnError: false,
    logger: config.NODE_ENV === "test" ? false : new ConsoleLogger({ json: true }),
  });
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
