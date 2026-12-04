export const SERVICE_NAME = process.env.SERVICE_NAME ?? 'order-service';
export const SERVICE_VERSION = process.env.SERVICE_VERSION ?? '0.1.0';
export const PORT = Number(process.env.PORT ?? 3003);
export const RABBITMQ_URL = process.env.RABBITMQ_URL ?? 'amqp://agrolink:agrolink@rabbitmq:5672';
