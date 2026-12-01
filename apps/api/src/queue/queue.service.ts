import { Injectable, Logger } from '@nestjs/common';

export interface ScheduledJob {
  name: string;
  payload: Record<string, unknown>;
  runAt: Date;
}

/**
 * Queue port. In-memory now; BullMQ implementation plugs in when Redis is
 * present (E9 worker). The interface is the contract — scheduling semantics
 * do not change.
 */
@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly jobs: Array<ScheduledJob & { handler: string }> = [];
  private readonly handlers = new Map<string, (payload: Record<string, unknown>) => Promise<void>>();
  private timer: NodeJS.Timeout | null = null;

  registerHandler(name: string, handler: (payload: Record<string, unknown>) => Promise<void>) {
    this.handlers.set(name, handler);
  }

  /** schedule a job — visible in the queue for inspection/testing */
  async schedule(name: string, payload: Record<string, unknown>, delayMs: number): Promise<void> {
    this.jobs.push({ name, payload, handler: name, runAt: new Date(Date.now() + delayMs) });
    this.logger.log(`job scheduled: ${name} in ${Math.round(delayMs / 1000)}s`);
    this.ensureTimer();
  }

  pending(): Array<{ name: string; runAt: Date }> {
    return this.jobs.map(({ name, runAt }) => ({ name, runAt }));
  }

  /** test hook — run due jobs immediately */
  async drain(): Promise<number> {
    const now = Date.now();
    let ran = 0;
    for (let i = this.jobs.length - 1; i >= 0; i--) {
      const job = this.jobs[i];
      if (job && job.runAt.getTime() <= now) {
        this.jobs.splice(i, 1);
        const handler = this.handlers.get(job.name);
        if (handler) {
          await handler(job.payload).catch((err) => this.logger.error(`job ${job.name} failed: ${err.message}`));
          ran += 1;
        }
      }
    }
    return ran;
  }

  private ensureTimer() {
    if (this.timer) return;
    this.timer = setInterval(() => {
      void this.drain();
      if (this.jobs.length === 0 && this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    }, 5000);
    this.timer.unref?.();
  }
}
