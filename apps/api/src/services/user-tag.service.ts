import { Injectable } from '@nestjs/common';
import type { UserTagEntity } from '@beeoutbounder/db';
import type { UserTagRepository } from '../repositories/user-tag.repository';

@Injectable()
export class UserTagService {
  constructor(private readonly userTagRepository: UserTagRepository) {}

  async findByUserId(userId: string): Promise<UserTagEntity[]> {
    return this.userTagRepository.findByUserId(userId);
  }

  async upsert(data: {
    userId: string;
    tagType: string;
    tagValue: string | null;
    updatedById: string;
  }): Promise<UserTagEntity> {
    return this.userTagRepository.upsert(data);
  }
}
