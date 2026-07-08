import { Kafka, logLevel, Producer } from 'kafkajs';

import { getEnvironment } from '@hotel-loyalty/shared/config';
import { LoyaltyEvent, loyaltyTopics } from './loyalty-events';

export const createKafka = (): Kafka | null => {
  const env = getEnvironment();

  if (env.kafkaBrokers.length === 0) {
    return null;
  }

  return new Kafka({
    brokers: env.kafkaBrokers,
    clientId: env.kafkaClientId,
    logLevel: logLevel.WARN
  });
};

export const publishLoyaltyEvent = async (event: LoyaltyEvent): Promise<void> => {
  const kafka = createKafka();

  if (!kafka) {
    return;
  }

  let producer: Producer | null = null;

  try {
    producer = kafka.producer();
    await producer.connect();
    await producer.send({
      topic: loyaltyTopics.events,
      messages: [
        {
          key: event.aggregateId,
          value: JSON.stringify(event)
        }
      ]
    });
  } finally {
    await producer?.disconnect();
  }
};
