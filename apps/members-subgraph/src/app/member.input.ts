import { Field, InputType } from '@nestjs/graphql';

import { MemberTier } from './member.model';

@InputType()
export class EnrollMemberInput {
  @Field()
  fullName!: string;

  @Field()
  email!: string;

  @Field(() => MemberTier, {
    defaultValue: MemberTier.Member
  })
  tier!: MemberTier;

  @Field(() => [String], {
    defaultValue: []
  })
  preferredMarkets!: string[];
}
