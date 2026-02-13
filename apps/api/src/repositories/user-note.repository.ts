import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserNoteEntity } from '@beeoutbounder/db';

@Injectable()
export class UserNoteRepository {
  constructor(
    @InjectRepository(UserNoteEntity)
    private readonly repo: Repository<UserNoteEntity>,
  ) {}

  async findByUserId(userId: string): Promise<UserNoteEntity[]> {
    return this.repo.find({
      where: { userId },
      relations: ['createdBy'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<UserNoteEntity | null> {
    return this.repo.findOne({ where: { id } });
  }

  async create(data: Partial<UserNoteEntity>): Promise<UserNoteEntity> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }
}
