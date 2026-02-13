import { Injectable } from '@nestjs/common';
import type { AnnouncementEntity } from '@beeoutbounder/db';
import type { AnnouncementRepository } from '../repositories/announcement.repository';
import { type AnnouncementFilter } from '../repositories/announcement.repository';

@Injectable()
export class AnnouncementService {
  constructor(private readonly announcementRepository: AnnouncementRepository) {}

  async findById(id: string): Promise<AnnouncementEntity | null> {
    return this.announcementRepository.findById(id);
  }

  async findByFilter(filter: AnnouncementFilter): Promise<[AnnouncementEntity[], number]> {
    return this.announcementRepository.findByFilter(filter);
  }

  async countApplications(announcementId: string): Promise<number> {
    return this.announcementRepository.countApplications(announcementId);
  }

  async create(data: Partial<AnnouncementEntity>): Promise<AnnouncementEntity> {
    return this.announcementRepository.create(data);
  }

  async update(id: string, data: Partial<AnnouncementEntity>): Promise<AnnouncementEntity | null> {
    return this.announcementRepository.update(id, data);
  }

  async duplicate(id: string, createdById: string): Promise<AnnouncementEntity> {
    const original = await this.announcementRepository.findById(id);
    if (!original) {
      throw new Error('Announcement not found');
    }

    return this.announcementRepository.create({
      programId: original.programId,
      name: `${original.name}의 사본`,
      jobType: original.jobType,
      recruitCount: original.recruitCount,
      publishStatus: 'UNPUBLISHED',
      recruitStatus: 'UPCOMING',
      recruitStartDate: original.recruitStartDate,
      recruitEndDate: original.recruitEndDate,
      thumbnailUrl: original.thumbnailUrl,
      detailContent: original.detailContent,
      scheduleResult: original.scheduleResult,
      scheduleTraining: original.scheduleTraining,
      scheduleOnsite: original.scheduleOnsite,
      createdById,
    });
  }

  async delete(id: string): Promise<void> {
    return this.announcementRepository.delete(id);
  }

  async incrementViewCount(id: string): Promise<void> {
    return this.announcementRepository.incrementViewCount(id);
  }
}
