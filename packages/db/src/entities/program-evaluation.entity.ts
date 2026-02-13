import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ParticipationEntity } from './participation.entity';
import { AdminEntity } from './admin.entity';

@Entity('program_evaluations')
export class ProgramEvaluationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'participation_id', type: 'uuid' })
  participationId: string;

  @ManyToOne(() => ParticipationEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'participation_id' })
  participation: ParticipationEntity;

  @Column({ name: 'criteria_scores', type: 'simple-json' })
  criteriaScores: Record<string, number>;

  @Column({ name: 'total_score', type: 'int', default: 0 })
  totalScore: number;

  @Column({ type: 'varchar', nullable: true })
  role: string | null;

  @Column({ type: 'text', nullable: true })
  comment: string | null;

  @Column({ name: 'evaluated_by_id', type: 'uuid' })
  evaluatedById: string;

  @ManyToOne(() => AdminEntity)
  @JoinColumn({ name: 'evaluated_by_id' })
  evaluatedBy: AdminEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
