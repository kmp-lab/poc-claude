import { Injectable } from '@nestjs/common';
import type { UserEntity } from '@beeoutbounder/db';
import type { UserRepository } from '../repositories/user.repository';
import { type UserFilter } from '../repositories/user.repository';

@Injectable()
export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  async findById(id: string): Promise<UserEntity | null> {
    return this.userRepository.findById(id);
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.userRepository.findByEmail(email);
  }

  async findByProviderIdAndProvider(
    providerId: string,
    authProvider: string,
  ): Promise<UserEntity | null> {
    return this.userRepository.findByProviderIdAndProvider(providerId, authProvider);
  }

  async create(data: Partial<UserEntity>): Promise<UserEntity> {
    return this.userRepository.create(data);
  }

  async update(id: string, data: Partial<UserEntity>): Promise<UserEntity | null> {
    return this.userRepository.update(id, data);
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.userRepository.update(id, { lastLoginAt: new Date() });
  }

  async findByFilter(filter: UserFilter): Promise<[UserEntity[], number]> {
    return this.userRepository.findByFilter(filter);
  }
}
