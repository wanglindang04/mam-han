import { BadRequestException, ForbiddenException, HttpStatus, Logger, PayloadTooLargeException, ValidationPipe } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { json, type NextFunction, type Request, type Response } from "express";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { allowedOrigins, readConfig } from "../config";

export function configureHttp(app: NestExpressApplication, config: ReturnType<typeof readConfig>) {
  const logger = new Logger("HTTP");
  app.set("trust proxy", config.TRUST_PROXY_HOPS);
  app.disable("x-powered-by");
  app.use(helmet({ strictTransportSecurity: config.NODE_ENV === "production" ? undefined : false }));
  app.use((request: Request, response: Response, next: NextFunction) => {
    const traceId = randomUUID();
    const started = performance.now();
    response.setHeader("X-Request-Id", traceId);
    response.setHeader("Cache-Control", "no-store");
    response.on("finish", () => logger.log({
      traceId,
      method: request.method,
      route: request.route?.path,
      status: response.statusCode,
      elapsedMs: Math.round(performance.now() - started),
    }));
    next();
  });
  const origins = allowedOrigins(config);
  app.enableCors({ origin: origins, credentials: true, exposedHeaders: ["X-Request-Id"] });
  app.use((request: Request, _response: Response, next: NextFunction) => {
    if (["GET", "HEAD", "OPTIONS"].includes(request.method) || origins.includes(request.get("Origin") ?? "")) {
      return next();
    }
    next(new ForbiddenException({ code: "ORIGIN_DENIED", message: "The request origin is not allowed." }));
  });
  const parseJson = json({ limit: "24kb" });
  app.use((request: Request, response: Response, next: NextFunction) => {
    parseJson(request, response, (error?: { status?: number }) => {
      if (error?.status === 413) {
        return next(new PayloadTooLargeException("Request body exceeds 24 KB."));
      }
      next(error ? new BadRequestException("Invalid JSON request body.") : undefined);
    });
  });
  app.setGlobalPrefix("api/v1", { exclude: ["health/live", "health/ready"] });
  app.useGlobalPipes(new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => new BadRequestException({
      code: "VALIDATION_FAILED",
      message: "Check the submitted fields.",
      fieldErrors: Object.fromEntries(errors.map((error) => [
        error.property,
        Object.values(error.constraints ?? {}),
      ])),
    }),
    errorHttpStatusCode: HttpStatus.BAD_REQUEST,
  }));
}
