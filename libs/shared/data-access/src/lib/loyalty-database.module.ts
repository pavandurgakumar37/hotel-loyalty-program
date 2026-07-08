import { DynamicModule, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TypeOrmModule } from '@nestjs/typeorm';

import { getEnvironment } from '@hotel-loyalty/shared/config';

@Module({})
export class LoyaltyDatabaseModule {
  static forRelational(): DynamicModule {
    const env = getEnvironment();

    if (!env.databaseEnabled) {
      return {
        module: LoyaltyDatabaseModule
      };
    }

    return {
      module: LoyaltyDatabaseModule,
      imports: [
        TypeOrmModule.forRoot({
          type: 'postgres',
          url: env.postgresUrl,
          autoLoadEntities: true,
          synchronize: false,
          retryAttempts: 5,
          retryDelay: 2000
        })
      ]
    };
  }

  static forDocument(): DynamicModule {
    const env = getEnvironment();

    if (!env.databaseEnabled) {
      return {
        module: LoyaltyDatabaseModule
      };
    }

    return {
      module: LoyaltyDatabaseModule,
      imports: [
        MongooseModule.forRoot(env.mongoUrl, {
          retryAttempts: 5,
          retryDelay: 2000
        })
      ]
    };
  }
}
