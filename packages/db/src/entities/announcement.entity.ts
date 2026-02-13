import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProgramEntity } from './program.entity';
import { AdminEntity } from './admin.entity';

@Entity('announcements')
export class AnnouncementEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'program_id', type: 'uuid' })
  programId: string;

  @ManyToOne(() => ProgramEntity, (program) => program.announcements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'program_id' })
  program: ProgramEntity;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ name: 'job_type', type: 'varchar' })
  jobType: string;

  @Column({ name: 'recruit_count', type: 'int' })
  recruitCount: number;

  @Column({ name: 'publish_status', type: 'varchar', default: 'UNPUBLISHED' })
  publishStatus: string;

  @Column({ name: 'recruit_status', type: 'varchar', default: 'UPCOMING' })
  recruitStatus: string;

  @Column({ name: 'recruit_start_date', type: 'date' })
  recruitStartDate: Date;

  @Column({ name: 'recruit_end_date', type: 'date' })
  recruitEndDate: Date;

  @Column({ name: 'thumbnail_url', type: 'varchar', nullable: true })
  thumbnailUrl: string | null;

  @Column({ name: 'detail_content', type: 'text', nullable: true })
  detailContent: string | null;

  @Column({ name: 'schedule_result', type: 'varchar', nullable: true })
  scheduleResult: string | null;

  @Column({ name: 'schedule_training', type: 'varchar', nullable: true })
  scheduleTraining: string | null;

  @Column({ name: 'schedule_onsite', type: 'varchar', nullable: true })
  scheduleOnsite: string | null;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount: number;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById: string;

  @ManyToOne(() => AdminEntity)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: AdminEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
