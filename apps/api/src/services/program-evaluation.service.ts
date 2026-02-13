import { Injectable } from '@nestjs/common';
import type { ProgramEvaluationEntity } from '@beeoutbounder/db';
import type { ProgramEvaluationRepository } from '../repositories/program-evaluation.repository';

@Injectable()
export class ProgramEvaluationService {
  constructor(private readonly programEvaluationRepository: ProgramEvaluationRepository) {}

  async findByParticipationId(participationId: string): Promise<ProgramEvaluationEntity | null> {
    return this.programEvaluationRepository.findByParticipationId(participationId);
  }

  async upsert(data: Partial<ProgramEvaluationEntity>): Promise<ProgramEvaluationEntity> {
    return this.programEvaluationRepository.upsert(data);
  }
}
