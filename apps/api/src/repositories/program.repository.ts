import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ProgramEntity } from '@beeoutbounder/db';

export interface ProgramFilter {
  page: number;
  limit: number;
  search?: string;
}

@Injectable()
export class ProgramRepository {
  constructor(
    @InjectRepository(ProgramEntity)
    private readonly repo: Repository<ProgramEntity>,
  ) {}

  async findById(id: string): Promise<ProgramEntity | null> {
    return this.repo.findOne({
      where: { id },
      relations: ['createdBy', 'announcements'],
    });
  }

  async findByFilter(filter: ProgramFilter): Promise<[ProgramEntity[], number]> {
    const qb = this.repo.createQueryBuilder('program');
    qb.leftJoinAndSelect('program.createdBy', 'createdBy');

    if (filter.search) {
      qb.andWhere('program.name ILIKE :search', { search: `%${filter.search}%` });
    }

    return qb
      .orderBy('program.createdAt', 'DESC')
      .skip((filter.page - 1) * filter.limit)
      .take(filter.limit)
      .getManyAndCount();
  }

  async create(data: Partial<ProgramEntity>): Promise<ProgramEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<ProgramEntity>): Promise<ProgramEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  async count(): Promise<number> {
    return this.repo.count();
  }
}
