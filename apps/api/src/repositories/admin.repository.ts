import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { AdminEntity } from '@beeoutbounder/db';
import type { AdminStatus } from '@beeoutbounder/shared';

@Injectable()
export class AdminRepository {
  constructor(
    @InjectRepository(AdminEntity)
    private readonly repo: Repository<AdminEntity>,
  ) {}

  async findById(id: string): Promise<AdminEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<AdminEntity | null> {
    return this.repo.findOne({ where: { email } });
  }

  async findAll(): Promise<AdminEntity[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findByStatus(status: AdminStatus): Promise<AdminEntity[]> {
    return this.repo.find({
      where: { status },
      order: { createdAt: 'DESC' },
    });
  }

  async count(): Promise<number> {
    return this.repo.count();
  }

  async create(data: Partial<AdminEntity>): Promise<AdminEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async update(id: string, data: Partial<AdminEntity>): Promise<AdminEntity | null> {
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
