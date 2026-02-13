import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserTagEntity } from '@beeoutbounder/db';

@Injectable()
export class UserTagRepository {
  constructor(
    @InjectRepository(UserTagEntity)
    private readonly repo: Repository<UserTagEntity>,
  ) {}

  async findByUserId(userId: string): Promise<UserTagEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['updatedBy'],
    });
  }

  async findByUserIdAndTagType(userId: string, tagType: string): Promise<UserTagEntity | null> {
    return this.repo.findOne({ where: { userId, tagType } });
  }

  async upsert(data: {
    userId: string;
    tagType: string;
    tagValue: string | null;
    updatedById: string;
  }): Promise<UserTagEntity> {
    const existing = await this.findByUserIdAndTagType(data.userId, data.tagType);
    if (existing) {
      await this.repo.update(existing.id, {
        tagValue: data.tagValue,
        updatedById: data.updatedById,
      });
      return this.repo.findOneOrFail({ where: { id: existing.id }, relations: ['updatedBy'] });
    }
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }
}
