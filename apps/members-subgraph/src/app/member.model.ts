import { Directive, Field, GraphQLISODateTime, ID, ObjectType, registerEnumType } from '@nestjs/graphql';

export enum MemberTier {
  Member = 'Member',
  Silver = 'Silver',
  Gold = 'Gold',
  Platinum = 'Platinum',
  Titanium = 'Titanium',
  Ambassador = 'Ambassador'
}

registerEnumType(MemberTier, {
  name: 'LoyaltyTier'
});

@ObjectType()
@Directive('@key(fields: "id")')
export class Member {
  @Field(() => ID)
  id!: string;

  @Field()
  fullName!: string;

  @Field()
  email!: string;

  @Field(() => MemberTier)
  tier!: MemberTier;

  @Field()
  lifetimeNights!: number;

  @Field()
  annualNights!: number;

  @Field()
  nextTier!: string;

  @Field()
  nextTierNightsRequired!: number;

  @Field(() => [String])
  preferredMarkets!: string[];

  @Field(() => GraphQLISODateTime)
  enrolledAt!: Date;
}
