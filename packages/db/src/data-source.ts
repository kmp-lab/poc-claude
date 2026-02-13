import type { DataSourceOptions } from 'typeorm';
import { DataSource } from 'typeorm';
import { UserEntity } from './entities/user.entity';
import { AdminEntity } from './entities/admin.entity';
import { ProgramEntity } from './entities/program.entity';
import { AnnouncementEntity } from './entities/announcement.entity';
import { ApplicationEntity } from './entities/application.entity';
import { ApplicationEvaluationEntity } from './entities/application-evaluation.entity';
import { ParticipationEntity } from './entities/participation.entity';
import { ProgramEvaluationEntity } from './entities/program-evaluation.entity';
import { UserNoteEntity } from './entities/user-note.entity';
import { UserTagEntity } from './entities/user-tag.entity';
import { InterviewEntity } from './entities/interview.entity';

export const entities = [
  UserEntity,
  AdminEntity,
  ProgramEntity,
  AnnouncementEntity,
  ApplicationEntity,
  ApplicationEvaluationEntity,
  ParticipationEntity,
  ProgramEvaluationEntity,
  UserNoteEntity,
  UserTagEntity,
  InterviewEntity,
];

export function createDataSourceOptions(overrides?: Partial<DataSourceOptions>): DataSourceOptions {
  return {
    type: 'postgres',
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    username: process.env.DB_USERNAME ?? 'postgres',
    password: process.env.DB_PASSWORD ?? 'postgres',
    database: process.env.DB_DATABASE ?? 'beeoutbounder',
    entities,
    synchronize: process.env.NODE_ENV !== 'production',
    logging: process.env.DB_LOGGING === 'true',
    ...overrides,
  } as DataSourceOptions;
}

export const AppDataSource = new DataSource(createDataSourceOptions());
