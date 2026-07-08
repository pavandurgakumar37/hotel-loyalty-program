import { Directive, Field, GraphQLISODateTime, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum BenefitStatus {
  Available = 'available',
  Reserved = 'reserved',
  Redeemed = 'redeemed',
  Expired = 'expired'
}

registerEnumType(BenefitStatus, {
  name: 'BenefitStatus'
});

@ObjectType()
export class Benefit {
  @Field(() => ID)
  code!: string;

  @Field()
  name!: string;

  @Field(() => BenefitStatus)
  status!: BenefitStatus;

  @Field(() => GraphQLISODateTime)
  expiresAt!: Date;
}

@ObjectType()
export class Redemption {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  memberId!: string;

  @Field()
  benefitCode!: string;

  @Field()
  propertyCode!: string;

  @Field(() => GraphQLISODateTime)
  redeemedAt!: Date;
}

@ObjectType()
export class RewardEvent {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  memberId!: string;

  @Field()
  type!: string;

  @Field()
  label!: string;

  @Field()
  payloadSummary!: string;

  @Field(() => GraphQLISODateTime)
  occurredAt!: Date;
}

@ObjectType()
@Directive('@extends')
@Directive('@key(fields: "id")')
export class Member {
  @Field(() => ID)
  @Directive('@external')
  id!: string;
}
