import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

/**
 * Mailer port (E7). MAIL_ENABLED=false → log fallback, feature never fails.
 * Production path: Resend API.
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);
  private readonly enabled = process.env.MAIL_ENABLED === 'true';
  private readonly resend: Resend | null;
  private readonly from = process.env.RESEND_FROM_EMAIL ?? 'JInterview Lab <noreply@jinterviewlab.com>';

  constructor() {
    const key = process.env.RESEND_API_KEY;
    this.resend = this.enabled && key ? new Resend(key) : null;
  }

  /** low-level send — html required, text derived */
  async sendHtml(to: string, subject: string, html: string): Promise<void> {
    if (!this.resend) {
      console.log(`[mailer:log-fallback] to=${to} subject="${subject}"`);
      return;
    }
    try {
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 500);
      await this.resend.emails.send({ from: this.from, to, subject, html, text });
      this.logger.log(`email sent to ${to}: ${subject}`);
    } catch (err) {
      // email failure must never break the caller's flow
      this.logger.error(`email send failed to ${to}: ${(err as Error).message}`);
    }
  }

  /** legacy text interface kept for auth-module call sites */
  async send(to: string, subject: string, text: string): Promise<void> {
    await this.sendHtml(to, subject, `<p>${text}</p>`);
  }
}
