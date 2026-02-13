import { Injectable } from '@nestjs/common';
import type { AdminEntity } from '@beeoutbounder/db';
import { AdminStatus } from '@beeoutbounder/shared';
import type { AdminRepository } from '../repositories/admin.repository';

@Injectable()
export class AdminService {
  constructor(private readonly adminRepository: AdminRepository) {}

  async findById(id: string): Promise<AdminEntity | null> {
    return this.adminRepository.findById(id);
  }

  async findByEmail(email: string): Promise<AdminEntity | null> {
    return this.adminRepository.findByEmail(email);
  }

  async findAll(): Promise<AdminEntity[]> {
    return this.adminRepository.findAll();
  }

  async create(data: Partial<AdminEntity>): Promise<AdminEntity> {
    return this.adminRepository.create(data);
  }

  async approve(id: string, approvedBy: string): Promise<AdminEntity | null> {
    return this.adminRepository.update(id, {
      status: AdminStatus.APPROVED,
      approvedBy,
      approvedAt: new Date(),
    });
  }

  async delete(id: string): Promise<void> {
    return this.adminRepository.delete(id);
  }

  async count(): Promise<number> {
    return this.adminRepository.count();
  }
}
