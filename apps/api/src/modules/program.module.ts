import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProgramEntity, ParticipationEntity, ProgramEvaluationEntity } from '@beeoutbounder/db';
import { ProgramService } from '../services/program.service';
import { ParticipationService } from '../services/participation.service';
import { ProgramEvaluationService } from '../services/program-evaluation.service';
import { ProgramRepository } from '../repositories/program.repository';
import { ParticipationRepository } from '../repositories/participation.repository';
import { ProgramEvaluationRepository } from '../repositories/program-evaluation.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProgramEntity, ParticipationEntity, ProgramEvaluationEntity]),
  ],
  providers: [
    ProgramService,
    ParticipationService,
    ProgramEvaluationService,
    ProgramRepository,
    ParticipationRepository,
    ProgramEvaluationRepository,
  ],
  exports: [ProgramService, ParticipationService, ProgramEvaluationService],
})
export class ProgramModule {}
