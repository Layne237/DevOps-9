import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';
import { EventEnvelope, EventPublisher, buildEnvelope } from '../../src/events/event-publisher';
import { FeedbackRepository } from '../../src/feedback.repository';
import { PrismaService } from '../../src/prisma/prisma.service';
import { InMemoryFeedbackRepository } from './in-memory-feedback.repository';

/** Keeps published events so tests can check them. */
export class RecordingEventPublisher extends EventPublisher {
  published: EventEnvelope[] = [];

  async publish<T>(type: string, data: T): Promise<EventEnvelope<T>> {
    const envelope = buildEnvelope(type, data);
    this.published.push(envelope);
    return envelope;
  }
}

export interface TestApp {
  app: INestApplication;
  repo: InMemoryFeedbackRepository;
  events: RecordingEventPublisher;
}

/** Full AppModule with an in-memory repository: no database, no broker. */
export async function createTestApp(): Promise<TestApp> {
  const repo = new InMemoryFeedbackRepository();
  const events = new RecordingEventPublisher();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(PrismaService)
    .useValue({})
    .overrideProvider(FeedbackRepository)
    .useValue(repo)
    .overrideProvider(EventPublisher)
    .useValue(events)
    .compile();
  const app = configureApp(moduleRef.createNestApplication());
  await app.init();
  return { app, repo, events };
}
