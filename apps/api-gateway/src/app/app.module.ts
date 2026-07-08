import { Controller, Get, Module } from '@nestjs/common';

import { GraphqlGatewayModule } from './graphql-gateway.module';
import { KafkaEventBridge } from './kafka-event-bridge.service';
import { LoyaltyRealtimeGateway } from './loyalty-realtime.gateway';

@Controller('health')
class HealthController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'api-gateway',
      timestamp: new Date().toISOString()
    };
  }
}

@Module({
  imports: [GraphqlGatewayModule],
  controllers: [HealthController],
  providers: [LoyaltyRealtimeGateway, KafkaEventBridge]
})
export class AppModule {}
