import { Injectable } from '@nestjs/common';
import type { ApplicationEvaluationEntity } from '@beeoutbounder/db';
import type { ApplicationEvaluationRepository } from '../repositories/application-evaluation.repository';

@Injectable()
export class ApplicationEvaluationService {
  constructor(private readonly applicationEvaluationRepository: ApplicationEvaluationRepository) {}

  async findById(id: string): Promise<ApplicationEvaluationEntity | null> {
    return this.applicationEvaluationRepository.findById(id);
  }

  async findByApplicationId(applicationId: string): Promise<ApplicationEvaluationEntity[]> {
    return this.applicationEvaluationRepository.findByApplicationId(applicationId);
  }

  async create(data: Partial<ApplicationEvaluationEntity>): Promise<ApplicationEvaluationEntity> {
    return this.applicationEvaluationRepository.create(data);
  }

  async delete(id: string): Promise<void> {
    return this.applicationEvaluationRepository.delete(id);
  }
}
