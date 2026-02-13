import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserEntity, UserTagEntity, ParticipationEntity } from '@beeoutbounder/db';

export interface UserFilter {
  search?: string;
  activityStatus?: string;
  tagType?: string;
  tagValue?: string;
  programId?: string;
  page: number;
  limit: number;
}

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { email } });
  }

  async findByProviderIdAndProvider(
    providerId: string,
    authProvider: string,
  ): Promise<UserEntity | null> {
    return this.repo.findOne({
      where: { providerId, authProvider: authProvider as any },
    });
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async findByFilter(filter: UserFilter): Promise<[UserEntity[], number]> {
    const qb = this.repo.createQueryBuilder('user');

    if (filter.search) {
      qb.andWhere('user.name ILIKE :search', { search: `%${filter.search}%` });
    }

    if (filter.activityStatus) {
      qb.andWhere('user.activityStatus = :activityStatus', {
        activityStatus: filter.activityStatus,
      });
    }

    if (filter.tagType && filter.tagValue) {
      qb.andWhere((qb2) => {
        const sub = qb2
          .subQuery()
          .select('ut.userId')
          .from(UserTagEntity, 'ut')
          .where('ut.tagType = :tagType AND ut.tagValue = :tagValue')
          .getQuery();
        return `user.id IN ${sub}`;
      });
      qb.setParameter('tagType', filter.tagType);
      qb.setParameter('tagValue', filter.tagValue);
    }

    if (filter.programId) {
      qb.andWhere((qb2) => {
        const sub = qb2
          .subQuery()
          .select('p.userId')
          .from(ParticipationEntity, 'p')
          .where('p.programId = :programId')
          .getQuery();
        return `user.id IN ${sub}`;
      });
      qb.setParameter('programId', filter.programId);
    }

    qb.orderBy('user.createdAt', 'DESC');
    qb.skip((filter.page - 1) * filter.limit);
    qb.take(filter.limit);

    return qb.getManyAndCount();
  }
}
