import { Controller, Get, Module } from '@nestjs/common';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';

import { LoyaltyDatabaseModule } from '@hotel-loyalty/shared/data-access';
import { RewardsResolver, RewardSubscriptionResolver } from './rewards.resolver';
import { RewardsService } from './rewards.service';

@Controller('health')
class HealthController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'rewards-subgraph',
      timestamp: new Date().toISOString()
    };
  }
}

@Module({
  imports: [
    LoyaltyDatabaseModule.forDocument(),
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        federation: 2
      },
      sortSchema: true,
      subscriptions: {
        'graphql-ws': true
      }
    })
  ],
  controllers: [HealthController],
  providers: [RewardsResolver, RewardSubscriptionResolver, RewardsService]
})
export class AppModule {}
