import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnnouncementEntity } from '@beeoutbounder/db';
import { AnnouncementService } from '../services/announcement.service';
import { AnnouncementRepository } from '../repositories/announcement.repository';

@Module({
  imports: [TypeOrmModule.forFeature([AnnouncementEntity])],
  providers: [AnnouncementService, AnnouncementRepository],
  exports: [AnnouncementService],
})
export class AnnouncementModule {}
