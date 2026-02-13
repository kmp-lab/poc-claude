import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { AnnouncementEntity } from '@beeoutbounder/db';

export interface AnnouncementFilter {
  publishStatus?: string;
  recruitStatus?: string;
  page: number;
  limit: number;
}

@Injectable()
export class AnnouncementRepository {
  constructor(
    @InjectRepository(AnnouncementEntity)
    private readonly repo: Repository<AnnouncementEntity>,
  ) {}

  async findById(id: string): Promise<AnnouncementEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['program', 'createdBy'],
    });
  }

  async findByFilter(filter: AnnouncementFilter): Promise<[AnnouncementEntity[], number]> {
    const qb = this.repo
      .createQueryBuilder('announcement')
      .leftJoinAndSelect('announcement.program', 'program')
      .leftJoinAndSelect('announcement.createdBy', 'createdBy');

    if (filter.publishStatus) {
      qb.andWhere('announcement.publishStatus = :publishStatus', {
        publishStatus: filter.publishStatus,
      });
    }

    if (filter.recruitStatus) {
      qb.andWhere('announcement.recruitStatus = :recruitStatus', {
        recruitStatus: filter.recruitStatus,
      });
    }

    return qb
      .orderBy('announcement.createdAt', 'DESC')
      .skip((filter.page - 1) * filter.limit)
      .take(filter.limit)
      .getManyAndCount();
  }

  async countApplications(announcementId: string): Promise<number> {
    const result = await this.repo.manager
      .createQueryBuilder()
      .select('COUNT(*)', 'count')
      .from('applications', 'app')
      .where('app.announcement_id = :announcementId', { announcementId })
      .getRawOne();
    return parseInt(result?.count || '0', 10);
  }

  async create(data: Partial<AnnouncementEntity>): Promise<AnnouncementEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<AnnouncementEntity>): Promise<AnnouncementEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  async incrementViewCount(id: string): Promise<void> {
    await this.repo.increment({ id }, 'viewCount', 1);
  }
}
