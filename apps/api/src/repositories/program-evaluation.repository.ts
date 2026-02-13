import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ProgramEvaluationEntity } from '@beeoutbounder/db';

@Injectable()
export class ProgramEvaluationRepository {
  constructor(
    @InjectRepository(ProgramEvaluationEntity)
    private readonly repo: Repository<ProgramEvaluationEntity>,
  ) {}

  async findByParticipationId(participationId: string): Promise<ProgramEvaluationEntity | null> {
    return this.repo.findOne({
      where: { participationId },
      relations: ['evaluatedBy'],
    });
  }

  async upsert(data: Partial<ProgramEvaluationEntity>): Promise<ProgramEvaluationEntity> {
    const existing = data.participationId
      ? await this.findByParticipationId(data.participationId)
      : null;

    if (existing) {
      await this.repo.update(existing.id, data);
      return (await this.findByParticipationId(data.participationId!))!;
    }

    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }
}
