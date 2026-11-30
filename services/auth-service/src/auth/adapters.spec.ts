import { Logger } from '@nestjs/common';
import { buildEnvelope, LoggingEventPublisher } from './events/event-publisher';
import { ConsoleSmsSender } from './sms/sms-sender';

describe('stub adapters', () => {
  let log: jest.SpyInstance;

  beforeEach(() => {
    log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
  });

  afterEach(() => log.mockRestore());

  it('ConsoleSmsSender logs the SMS', async () => {
    await new ConsoleSmsSender().send('+237670000003', 'hello');
    expect(log).toHaveBeenCalledWith('SMS to +237670000003: hello');
  });

  it('LoggingEventPublisher logs the envelope from docs/events.md', async () => {
    const envelope = await new LoggingEventPublisher().publish('user.registered', { userId: 'u' });
    expect(envelope).toEqual({
      id: expect.any(String),
      type: 'user.registered',
      occurredAt: expect.any(String),
      source: 'auth-service',
      data: { userId: 'u' },
    });
    expect(log.mock.calls[0][0]).toContain('"type":"user.registered"');
  });

  it('buildEnvelope uses ISO 8601 UTC dates', () => {
    expect(buildEnvelope('x', {}).occurredAt).toMatch(/Z$/);
  });
});
