export interface LoyaltyEnvironment {
  nodeEnv: string;
  apiGatewayPort: number;
  membersSubgraphPort: number;
  staysSubgraphPort: number;
  rewardsSubgraphPort: number;
  membersSubgraphUrl: string;
  staysSubgraphUrl: string;
  rewardsSubgraphUrl: string;
  databaseEnabled: boolean;
  postgresUrl: string;
  mongoUrl: string;
  kafkaBrokers: string[];
  kafkaClientId: string;
  kafkaGroupId: string;
}

const readNumber = (name: string, fallback: number): number => {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const readBoolean = (name: string, fallback: boolean): boolean => {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }

  return ['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
};

const readList = (name: string, fallback: string[]): string[] => {
  const value = process.env[name];
  if (!value) {
    return fallback;
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
};

export const getEnvironment = (): LoyaltyEnvironment => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  apiGatewayPort: readNumber('API_GATEWAY_PORT', 3333),
  membersSubgraphPort: readNumber('MEMBERS_SUBGRAPH_PORT', 3341),
  staysSubgraphPort: readNumber('STAYS_SUBGRAPH_PORT', 3342),
  rewardsSubgraphPort: readNumber('REWARDS_SUBGRAPH_PORT', 3343),
  membersSubgraphUrl: process.env.MEMBERS_SUBGRAPH_URL ?? 'http://localhost:3341/graphql',
  staysSubgraphUrl: process.env.STAYS_SUBGRAPH_URL ?? 'http://localhost:3342/graphql',
  rewardsSubgraphUrl: process.env.REWARDS_SUBGRAPH_URL ?? 'http://localhost:3343/graphql',
  databaseEnabled: readBoolean('DATABASE_ENABLED', false),
  postgresUrl: process.env.POSTGRES_URL ?? 'postgres://loyalty:loyalty@localhost:5432/loyalty',
  mongoUrl: process.env.MONGO_URL ?? 'mongodb://localhost:27017/loyalty',
  kafkaBrokers: readList('KAFKA_BROKERS', []),
  kafkaClientId: process.env.KAFKA_CLIENT_ID ?? 'loyalty-platform',
  kafkaGroupId: process.env.KAFKA_GROUP_ID ?? 'loyalty-gateway'
});
