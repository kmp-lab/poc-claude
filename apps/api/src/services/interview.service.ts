import { Injectable } from '@nestjs/common';
import type { InterviewEntity } from '@beeoutbounder/db';
import type { InterviewRepository } from '../repositories/interview.repository';

@Injectable()
export class InterviewService {
  constructor(private readonly interviewRepository: InterviewRepository) {}

  async findById(id: string): Promise<InterviewEntity | null> {
    return this.interviewRepository.findById(id);
  }

  async findAll(options?: { page?: number; limit?: number }): Promise<{
    items: InterviewEntity[];
    total: number;
  }> {
    return this.interviewRepository.findAll(options);
  }

  async create(data: Partial<InterviewEntity>): Promise<InterviewEntity> {
    return this.interviewRepository.create(data);
  }

  async update(id: string, data: Partial<InterviewEntity>): Promise<InterviewEntity | null> {
    return this.interviewRepository.update(id, data);
  }

  async delete(id: string): Promise<void> {
    return this.interviewRepository.delete(id);
  }
}
