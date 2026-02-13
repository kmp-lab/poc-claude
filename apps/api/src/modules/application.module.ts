import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApplicationEntity, ApplicationEvaluationEntity } from '@beeoutbounder/db';
import { ApplicationService } from '../services/application.service';
import { ApplicationEvaluationService } from '../services/application-evaluation.service';
import { ApplicationRepository } from '../repositories/application.repository';
import { ApplicationEvaluationRepository } from '../repositories/application-evaluation.repository';

@Module({
  imports: [TypeOrmModule.forFeature([ApplicationEntity, ApplicationEvaluationEntity])],
  providers: [
    ApplicationService,
    ApplicationEvaluationService,
    ApplicationRepository,
    ApplicationEvaluationRepository,
  ],
  exports: [ApplicationService, ApplicationEvaluationService],
})
export class ApplicationModule {}
