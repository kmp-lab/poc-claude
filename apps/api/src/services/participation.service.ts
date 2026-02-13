import { Injectable } from '@nestjs/common';
import type { ParticipationEntity } from '@beeoutbounder/db';
import type { ParticipationRepository } from '../repositories/participation.repository';

@Injectable()
export class ParticipationService {
  constructor(private readonly participationRepository: ParticipationRepository) {}

  async findById(id: string): Promise<ParticipationEntity | null> {
    return this.participationRepository.findById(id);
  }

  async findByProgramId(programId: string): Promise<ParticipationEntity[]> {
    return this.participationRepository.findByProgramId(programId);
  }

  async findByUserId(userId: string): Promise<ParticipationEntity[]> {
    return this.participationRepository.findByUserId(userId);
  }

  async create(data: Partial<ParticipationEntity>): Promise<ParticipationEntity> {
    return this.participationRepository.create(data);
  }

  async updateStatus(id: string, status: string): Promise<ParticipationEntity | null> {
    return this.participationRepository.update(id, { status });
  }
}
