import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InterviewEntity } from '@beeoutbounder/db';
import { InterviewService } from '../services/interview.service';
import { InterviewRepository } from '../repositories/interview.repository';

@Module({
  imports: [TypeOrmModule.forFeature([InterviewEntity])],
  providers: [InterviewService, InterviewRepository],
  exports: [InterviewService],
})
export class InterviewModule {}
