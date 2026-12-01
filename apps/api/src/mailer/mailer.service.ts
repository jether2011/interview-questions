import { Injectable } from '@nestjs/common';

/**
 * Mailer port — log fallback now, Resend implementation in E7.
 * The feature never hard-fails: MAIL_ENABLED=false just logs the rendered email.
 */
@Injectable()
export class MailerService {
  private readonly enabled = process.env.MAIL_ENABLED === 'true';

  async send(to: string, subject: string, text: string): Promise<void> {
    if (!this.enabled) {
      console.log(`[mailer:log-fallback] to=${to} subject="${subject}" body=${text}`);
      return;
    }
    // Resend wiring lands in E7 — until then log even when enabled.
    console.log(`[mailer:unwired] to=${to} subject="${subject}"`);
  }
}
