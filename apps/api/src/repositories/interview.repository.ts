import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { InterviewEntity } from '@beeoutbounder/db';

@Injectable()
export class InterviewRepository {
  constructor(
    @InjectRepository(InterviewEntity)
    private readonly repo: Repository<InterviewEntity>,
  ) {}

  async findById(id: string): Promise<InterviewEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['createdBy'],
    });
  }

  async findAll(options?: { page?: number; limit?: number }): Promise<{
    items: InterviewEntity[];
    total: number;
  }> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;

    const [items, total] = await this.repo.findAndCount({
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { items, total };
  }

  async create(data: Partial<InterviewEntity>): Promise<InterviewEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<InterviewEntity>): Promise<InterviewEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
