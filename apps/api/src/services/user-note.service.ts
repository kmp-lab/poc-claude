import { Injectable } from '@nestjs/common';
import type { UserNoteEntity } from '@beeoutbounder/db';
import type { UserNoteRepository } from '../repositories/user-note.repository';

@Injectable()
export class UserNoteService {
  constructor(private readonly userNoteRepository: UserNoteRepository) {}

  async findByUserId(userId: string): Promise<UserNoteEntity[]> {
    return this.userNoteRepository.findByUserId(userId);
  }

  async findById(id: string): Promise<UserNoteEntity | null> {
    return this.userNoteRepository.findById(id);
  }

  async create(data: {
    userId: string;
    content: string;
    createdById: string;
  }): Promise<UserNoteEntity> {
    return this.userNoteRepository.create(data);
  }

  async delete(id: string): Promise<void> {
    return this.userNoteRepository.delete(id);
  }
}
