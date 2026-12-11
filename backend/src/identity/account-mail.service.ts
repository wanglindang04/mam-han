import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from "@nestjs/common";
import nodemailer from "nodemailer";
import { readConfig } from "../config";

export interface AccountMail {
  to: string;
  purpose: "verify-email" | "reset-password";
  link: string;
}

@Injectable()
export class AccountMailService {
  private readonly logger = new Logger(AccountMailService.name);
  get available() {
    const config = readConfig();
    return Boolean(config.SMTP_URL && config.MAIL_FROM);
  }
  assertAvailable() {
    if (!this.available)
      throw new ServiceUnavailableException({
        code: "EMAIL_UNAVAILABLE",
        message: "Email delivery is unavailable.",
      });
  }
  async send(message: AccountMail) {
    const config = readConfig();
    this.assertAvailable();
    const transport = nodemailer.createTransport(config.SMTP_URL!, {
      from: config.MAIL_FROM,
    });
    try {
      await transport.sendMail({
        to: message.to,
        subject:
          message.purpose === "verify-email"
            ? "Xác minh email — Mầm Hán"
            : "Đặt lại mật khẩu — Mầm Hán",
        text: `${message.purpose === "verify-email" ? "Xác minh email của bạn" : "Đặt lại mật khẩu của bạn"} bằng liên kết dưới đây. Liên kết chỉ dùng một lần và có hiệu lực trong 30 phút.\n\n${message.link}\n\nNếu không yêu cầu thao tác này, bạn có thể bỏ qua email.`,
      });
      return true;
    } catch {
      // Never log recipient addresses, credentials, reset URLs or token material.
      this.logger.warn(
        "Account email delivery failed; request a new link to retry.",
      );
      return false;
    } finally {
      transport.close();
    }
  }
}
