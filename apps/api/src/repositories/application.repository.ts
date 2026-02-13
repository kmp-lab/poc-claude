import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { In } from 'typeorm';
import { ApplicationEntity } from '@beeoutbounder/db';

export interface ApplicationFilter {
  statuses?: string[];
  announcementIds?: string[];
  page?: number;
  limit?: number;
}

@Injectable()
export class ApplicationRepository {
  constructor(
    @InjectRepository(ApplicationEntity)
    private readonly repo: Repository<ApplicationEntity>,
  ) {}

  async findById(id: string): Promise<ApplicationEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['announcement', 'announcement.program', 'user'],
    });
  }

  async findByFilter(filter: ApplicationFilter): Promise<{
    items: ApplicationEntity[];
    total: number;
  }> {
    const page = filter.page || 1;
    const limit = filter.limit || 10;

    const qb = this.repo
      .createQueryBuilder('app')
      .leftJoinAndSelect('app.announcement', 'announcement')
      .leftJoinAndSelect('announcement.program', 'program')
      .leftJoinAndSelect('app.user', 'user');

    if (filter.statuses && filter.statuses.length > 0) {
      qb.andWhere('app.status IN (:...statuses)', { statuses: filter.statuses });
    }

    if (filter.announcementIds && filter.announcementIds.length > 0) {
      qb.andWhere('app.announcementId IN (:...announcementIds)', {
        announcementIds: filter.announcementIds,
      });
    }

    qb.orderBy('app.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [items, total] = await qb.getManyAndCount();
    return { items, total };
  }

  async findByUserId(userId: string): Promise<ApplicationEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['announcement', 'announcement.program'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAllByFilter(
    filter: Omit<ApplicationFilter, 'page' | 'limit'>,
  ): Promise<ApplicationEntity[]> {
    const qb = this.repo
      .createQueryBuilder('app')
      .leftJoinAndSelect('app.announcement', 'announcement')
      .leftJoinAndSelect('announcement.program', 'program')
      .leftJoinAndSelect('app.user', 'user');

    if (filter.statuses && filter.statuses.length > 0) {
      qb.andWhere('app.status IN (:...statuses)', { statuses: filter.statuses });
    }

    if (filter.announcementIds && filter.announcementIds.length > 0) {
      qb.andWhere('app.announcementId IN (:...announcementIds)', {
        announcementIds: filter.announcementIds,
      });
    }

    qb.orderBy('app.createdAt', 'DESC');

    return qb.getMany();
  }

  async create(data: Partial<ApplicationEntity>): Promise<ApplicationEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async updateStatus(id: string, status: string): Promise<ApplicationEntity | null> {
    await this.repo.update(id, { status });
    return this.findById(id);
  }
}
