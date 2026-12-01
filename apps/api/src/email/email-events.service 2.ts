import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { MailerService } from '../mailer/mailer.service';
import { QueueService } from '../queue/queue.service';
import {
  welcomeEmail, firstWinNudgeEmail, paymentReceiptEmail, paymentFailedEmail, cancellationEmail
} from './templates';

const APP_URL = () => process.env.APP_BASE_URL ?? 'http://localhost:3000';

/**
 * Email orchestration (E7-S2/S3). Payment events arrive from the webhook
 * handler; onboarding drip schedules through the queue.
 */
@Injectable()
export class EmailEventsService implements OnModuleInit {
  private readonly logger = new Logger(EmailEventsService.name);

  constructor(
    @Inject(MailerService) private readonly mailer: MailerService,
    @Inject(QueueService) private readonly queue: QueueService
  ) {}

  onModuleInit() {
    this.queue.registerHandler('email.first-win-nudge', async (payload) => {
      const email = payload['email'];
      if (typeof email !== 'string') return;
      const t = firstWinNudgeEmail(`${APP_URL()}/practice`);
      await this.mailer.sendHtml(email, t.subject, t.html);
    });
  }

  /** E7-S3 — day-0 welcome + first-win nudge sequence */
  async onUserRegistered(email: string): Promise<void> {
    const t = welcomeEmail('', `${APP_URL()}/`);
    await this.mailer.sendHtml(email, t.subject, t.html);
    // nudge 24h later (24*3600*1000) — shortened in tests via drain()
    await this.queue.schedule('email.first-win-nudge', { email }, 24 * 60 * 60 * 1000);
    this.logger.log(`onboarding sequence started for ${email}`);
  }

  /** E7-S2 — payment lifecycle */
  async onPaymentSucceeded(email: string, planName: string, amountFormatted: string): Promise<void> {
    const t = paymentReceiptEmail(planName, amountFormatted, `${APP_URL()}/me/billing`);
    await this.mailer.sendHtml(email, t.subject, t.html);
  }

  async onPaymentFailed(email: string): Promise<void> {
    const t = paymentFailedEmail(`${APP_URL()}/me/billing`);
    await this.mailer.sendHtml(email, t.subject, t.html);
  }

  async onSubscriptionCanceled(email: string, periodEnd: Date): Promise<void> {
    const t = cancellationEmail(periodEnd.toDateString(), `${APP_URL()}/me/billing`);
    await this.mailer.sendHtml(email, t.subject, t.html);
  }
}
