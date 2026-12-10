import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import type { Request, Response } from "express";
import { STATUS_CODES } from "node:http";

interface ProblemFields {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string[]>;
}

const defaultCodes: Record<number, string> = {
  400: "BAD_REQUEST",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  413: "PAYLOAD_TOO_LARGE",
  422: "INVALID_STATE",
  429: "RATE_LIMITED",
  503: "UNAVAILABLE",
};

@Catch()
export class ProblemFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const request = host.switchToHttp().getRequest<Request>();
    const response = host.switchToHttp().getResponse<Response>();
    const traceId = String(response.getHeader("X-Request-Id") ?? "");
    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;
    const raw = exception instanceof HttpException ? exception.getResponse() : {};
    const problem = (typeof raw === "string" ? { message: raw } : raw) as ProblemFields;
    const title = STATUS_CODES[status] ?? "Error";

    if (status === 500) {
      this.logger.error({ traceId, method: request.method, errorType: exception instanceof Error ? exception.name : "Unknown" });
    }

    response.status(status).type("application/problem+json").json({
      type: "about:blank",
      title,
      status,
      code: status >= 500 ? defaultCodes[status] ?? "INTERNAL_ERROR" : problem.code ?? defaultCodes[status] ?? "HTTP_ERROR",
      detail: status >= 500 || typeof problem.message !== "string" ? title : problem.message,
      traceId,
      ...(problem.fieldErrors && status < 500 ? { fieldErrors: problem.fieldErrors } : {}),
    });
  }
}
