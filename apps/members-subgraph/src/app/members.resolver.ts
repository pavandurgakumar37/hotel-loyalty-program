import { Args, ID, Mutation, Query, ResolveReference, Resolver } from '@nestjs/graphql';

import { EnrollMemberInput } from './member.input';
import { Member } from './member.model';
import { MembersService } from './members.service';

@Resolver(() => Member)
export class MembersResolver {
  constructor(private readonly membersService: MembersService) {}

  @Query(() => [Member])
  members(): Member[] {
    return this.membersService.findAll();
  }

  @Query(() => Member, {
    nullable: true
  })
  member(@Args('id', { type: () => ID }) id: string): Member | null {
    return this.membersService.findById(id);
  }

  @Mutation(() => Member)
  enrollMember(@Args('input') input: EnrollMemberInput): Promise<Member> {
    return this.membersService.enroll(input);
  }

  @ResolveReference()
  resolveReference(reference: { id: string }): Member | null {
    return this.membersService.findById(reference.id);
  }
}
