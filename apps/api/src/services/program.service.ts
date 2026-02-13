import { Injectable } from '@nestjs/common';
import type { ProgramEntity } from '@beeoutbounder/db';
import type { ProgramRepository } from '../repositories/program.repository';
import { type ProgramFilter } from '../repositories/program.repository';

@Injectable()
export class ProgramService {
  constructor(private readonly programRepository: ProgramRepository) {}

  async findById(id: string): Promise<ProgramEntity | null> {
    return this.programRepository.findById(id);
  }

  async findByFilter(filter: ProgramFilter): Promise<[ProgramEntity[], number]> {
    return this.programRepository.findByFilter(filter);
  }

  async create(data: Partial<ProgramEntity>): Promise<ProgramEntity> {
    return this.programRepository.create(data);
  }

  async update(id: string, data: Partial<ProgramEntity>): Promise<ProgramEntity | null> {
    return this.programRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    return this.programRepository.delete(id);
  }

  async count(): Promise<number> {
    return this.programRepository.count();
  }
}
