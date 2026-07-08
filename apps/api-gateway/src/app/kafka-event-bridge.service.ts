import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import type { Consumer, EachMessagePayload } from 'kafkajs';

import { getEnvironment } from '@hotel-loyalty/shared/config';
import { createKafka, LoyaltyEvent, loyaltyTopics } from '@hotel-loyalty/shared/events';
import { LoyaltyRealtimeGateway } from './loyalty-realtime.gateway';

@Injectable()
export class KafkaEventBridge implements OnModuleInit, OnModuleDestroy {
  private consumer?: Consumer;

  constructor(private readonly realtimeGateway: LoyaltyRealtimeGateway) {}

  async onModuleInit() {
    const kafka = createKafka();
    const env = getEnvironment();

    if (!kafka || env.kafkaBrokers.length === 0) {
      return;
    }

    this.consumer = kafka.consumer({ groupId: env.kafkaGroupId });
    await this.consumer.connect();
    await this.consumer.subscribe({ topic: loyaltyTopics.events, fromBeginning: false });
    await this.consumer.run({
      eachMessage: async (payload) => this.handleMessage(payload)
    });
  }

  async onModuleDestroy() {
    await this.consumer?.disconnect();
  }

  private async handleMessage({ message }: EachMessagePayload) {
    if (!message.value) {
      return;
    }

    try {
      const event = JSON.parse(message.value.toString()) as LoyaltyEvent;
      this.realtimeGateway.broadcast(event);
    } catch (error) {
      console.warn('Unable to parse loyalty event from Kafka', error);
    }
  }
}
