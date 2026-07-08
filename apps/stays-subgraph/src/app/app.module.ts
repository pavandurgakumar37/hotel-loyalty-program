import { Controller, Get, Module } from '@nestjs/common';
import { ApolloFederationDriver, ApolloFederationDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';

import { LoyaltyDatabaseModule } from '@hotel-loyalty/shared/data-access';
import { MemberStaysResolver, StaysResolver } from './stays.resolver';
import { StaysService } from './stays.service';

@Controller('health')
class HealthController {
  @Get()
  health() {
    return {
      status: 'ok',
      service: 'stays-subgraph',
      timestamp: new Date().toISOString()
    };
  }
}

@Module({
  imports: [
    LoyaltyDatabaseModule.forRelational(),
    GraphQLModule.forRoot<ApolloFederationDriverConfig>({
      driver: ApolloFederationDriver,
      autoSchemaFile: {
        federation: 2
      },
      sortSchema: true
    })
  ],
  controllers: [HealthController],
  providers: [StaysResolver, MemberStaysResolver, StaysService]
})
export class AppModule {}
