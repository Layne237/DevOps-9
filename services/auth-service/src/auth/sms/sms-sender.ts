import { Injectable, Logger } from '@nestjs/common';

/**
 * Port for sending SMS. Used as the DI token (abstract class) so the implementation can be
 * swapped without touching AuthService.
 * TODO(FR-A01): replace ConsoleSmsSender with an implementation that asks notification-service
 * (Africa's Talking) to send the SMS.
 */
export abstract class SmsSender {
  abstract send(phone: string, message: string): Promise<void>;
}

/** Development stub: writes the SMS to the logs instead of sending it. */
@Injectable()
export class ConsoleSmsSender extends SmsSender {
  private readonly logger = new Logger('SmsSender');

  async send(phone: string, message: string): Promise<void> {
    this.logger.log(`SMS to ${phone}: ${message}`);
  }
}
