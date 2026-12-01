import { Module } from '@nestjs/common';
import { MailerService } from '../mailer/mailer.service';
import { QueueService } from '../queue/queue.service';
import { EmailEventsService } from './email-events.service';

@Module({
  providers: [MailerService, QueueService, EmailEventsService],
  exports: [MailerService, QueueService, EmailEventsService]
})
export class EmailModule {}
