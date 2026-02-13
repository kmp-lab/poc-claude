import { Injectable } from '@nestjs/common';
import type { ApplicationEntity } from '@beeoutbounder/db';
import type { ApplicationRepository } from '../repositories/application.repository';
import { type ApplicationFilter } from '../repositories/application.repository';

@Injectable()
export class ApplicationService {
  constructor(private readonly applicationRepository: ApplicationRepository) {}

  async findById(id: string): Promise<ApplicationEntity | null> {
    return this.applicationRepository.findById(id);
  }

  async findByFilter(filter: ApplicationFilter): Promise<{
    items: ApplicationEntity[];
    total: number;
  }> {
    return this.applicationRepository.findByFilter(filter);
  }

  async findByUserId(userId: string): Promise<ApplicationEntity[]> {
    return this.applicationRepository.findByUserId(userId);
  }

  async findAllByFilter(
    filter: Omit<ApplicationFilter, 'page' | 'limit'>,
  ): Promise<ApplicationEntity[]> {
    return this.applicationRepository.findAllByFilter(filter);
  }

  async create(data: Partial<ApplicationEntity>): Promise<ApplicationEntity> {
    return this.applicationRepository.create(data);
  }

  async updateStatus(id: string, status: string): Promise<ApplicationEntity | null> {
    return this.applicationRepository.updateStatus(id, status);
  }
}
