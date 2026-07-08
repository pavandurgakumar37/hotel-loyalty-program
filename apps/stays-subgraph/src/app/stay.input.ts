import { Field, Float, GraphQLISODateTime, ID, InputType } from '@nestjs/graphql';

@InputType()
export class PostStayInput {
  @Field(() => ID)
  memberId!: string;

  @Field()
  propertyCode!: string;

  @Field(() => GraphQLISODateTime)
  checkIn!: Date;

  @Field(() => GraphQLISODateTime)
  checkOut!: Date;

  @Field()
  nights!: number;

  @Field(() => Float)
  totalSpend!: number;
}
