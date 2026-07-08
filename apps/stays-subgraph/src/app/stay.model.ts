import { Directive, Field, Float, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Property {
  @Field(() => ID)
  code!: string;

  @Field()
  name!: string;

  @Field()
  brand!: string;

  @Field()
  market!: string;

  @Field()
  imageUrl!: string;
}

@ObjectType()
@Directive('@key(fields: "id")')
export class Stay {
  @Field(() => ID)
  id!: string;

  @Field(() => ID)
  memberId!: string;

  @Field(() => Property)
  property!: Property;

  @Field(() => GraphQLISODateTime)
  checkIn!: Date;

  @Field(() => GraphQLISODateTime)
  checkOut!: Date;

  @Field()
  nights!: number;

  @Field(() => Float)
  totalSpend!: number;

  @Field()
  pointsEarned!: number;
}

@ObjectType()
@Directive('@extends')
@Directive('@key(fields: "id")')
export class Member {
  @Field(() => ID)
  @Directive('@external')
  id!: string;
}
