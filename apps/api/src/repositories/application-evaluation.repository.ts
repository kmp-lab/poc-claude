import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ApplicationEvaluationEntity } from '@beeoutbounder/db';

@Injectable()
export class ApplicationEvaluationRepository {
  constructor(
    @InjectRepository(ApplicationEvaluationEntity)
    private readonly repo: Repository<ApplicationEvaluationEntity>,
  ) {}

  async findById(id: string): Promise<ApplicationEvaluationEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['evaluatedBy'],
    });
  }

  async findByApplicationId(applicationId: string): Promise<ApplicationEvaluationEntity[]> {
    return this.repo.find({
      where: { applicationId },
      relations: ['evaluatedBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async create(data: Partial<ApplicationEvaluationEntity>): Promise<ApplicationEvaluationEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
