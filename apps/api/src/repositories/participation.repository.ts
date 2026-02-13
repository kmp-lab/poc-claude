import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ParticipationEntity } from '@beeoutbounder/db';

@Injectable()
export class ParticipationRepository {
  constructor(
    @InjectRepository(ParticipationEntity)
    private readonly repo: Repository<ParticipationEntity>,
  ) {}

  async findById(id: string): Promise<ParticipationEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['user', 'program', 'announcement'],
    });
  }

  async findByProgramId(programId: string): Promise<ParticipationEntity[]> {
    return this.repo.find({
      where: { programId },
      relations: ['user', 'announcement'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByUserId(userId: string): Promise<ParticipationEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['program', 'announcement'],
      order: { createdAt: 'DESC' },
    });
  }

  async create(data: Partial<ParticipationEntity>): Promise<ParticipationEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(
    id: string,
    data: Partial<ParticipationEntity>,
  ): Promise<ParticipationEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }
}
