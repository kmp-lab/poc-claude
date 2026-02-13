import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity, AdminEntity } from '@beeoutbounder/db';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';
import { AdminService } from '../services/admin.service';
import { UserRepository } from '../repositories/user.repository';
import { AdminRepository } from '../repositories/admin.repository';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, AdminEntity])],
  providers: [AuthService, UserService, AdminService, UserRepository, AdminRepository],
  exports: [AuthService, UserService, AdminService],
})
export class AuthModule {}
