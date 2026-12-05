import { Injectable, Logger } from '@nestjs/common';

/**
 * Port for the SMS provider. Abstract class = DI token.
 * TODO(FR-U02): replace ConsoleSmsSender with an Africa's Talking client (API key in .env / GitHub Secrets).
 */
export abstract class SmsSender {
  abstract send(phone: string, message: string): Promise<void>;
}

/** Stub: prints the SMS instead of sending it (never log real secrets here). */
@Injectable()
export class ConsoleSmsSender extends SmsSender {
  private readonly logger = new Logger('SmsSender');

  async send(phone: string, message: string): Promise<void> {
    this.logger.log(`SMS to ${phone}: ${message}`);
  }
}
