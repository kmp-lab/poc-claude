import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApplicationEntity } from './application.entity';
import { AdminEntity } from './admin.entity';

@Entity('application_evaluations')
export class ApplicationEvaluationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'application_id', type: 'uuid' })
  applicationId: string;

  @ManyToOne(() => ApplicationEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'application_id' })
  application: ApplicationEntity;

  @Column({ name: 'score_1', type: 'int', default: 0 })
  score1: number;

  @Column({ name: 'score_2', type: 'int', default: 0 })
  score2: number;

  @Column({ name: 'score_3', type: 'int', default: 0 })
  score3: number;

  @Column({ name: 'total_score', type: 'int', default: 0 })
  totalScore: number;

  @Column({ type: 'varchar', length: 200, nullable: true })
  memo: string | null;

  @Column({ name: 'evaluated_by_id', type: 'uuid' })
  evaluatedById: string;

  @ManyToOne(() => AdminEntity)
  @JoinColumn({ name: 'evaluated_by_id' })
  evaluatedBy: AdminEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
