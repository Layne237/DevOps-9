import { Injectable, Logger } from '@nestjs/common';
import { NotificationRepository } from '../notification.repository';
import { SmsSender } from './sms-sender';

/** Sends an SMS and records the result. Never throws: a failed SMS must not break a request or an event. */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);

  constructor(
    private readonly sender: SmsSender,
    private readonly repo: NotificationRepository,
  ) {}

  async deliver(phone: string, message: string): Promise<'SENT' | 'FAILED'> {
    try {
      await this.sender.send(phone, message);
      await this.repo.logSms({ phone, message, status: 'SENT' });
      return 'SENT';
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      this.logger.error(`SMS to ${phone} failed: ${error}`);
      await this.repo.logSms({ phone, message, status: 'FAILED', error }).catch(() => undefined);
      return 'FAILED';
    }
  }
}
