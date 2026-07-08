import { Field, ID, InputType } from '@nestjs/graphql';

@InputType()
export class RedeemBenefitInput {
  @Field(() => ID)
  memberId!: string;

  @Field()
  benefitCode!: string;

  @Field()
  propertyCode!: string;
}
