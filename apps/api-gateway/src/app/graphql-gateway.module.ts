import { IntrospectAndCompose } from '@apollo/gateway';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloGatewayDriver, ApolloGatewayDriverConfig } from '@nestjs/apollo';

import { getEnvironment } from '@hotel-loyalty/shared/config';

const env = getEnvironment();

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloGatewayDriverConfig>({
      driver: ApolloGatewayDriver,
      gateway: {
        supergraphSdl: new IntrospectAndCompose({
          subgraphs: [
            { name: 'members', url: env.membersSubgraphUrl },
            { name: 'stays', url: env.staysSubgraphUrl },
            { name: 'rewards', url: env.rewardsSubgraphUrl }
          ]
        })
      }
    })
  ]
})
export class GraphqlGatewayModule {}
