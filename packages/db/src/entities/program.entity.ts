import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { AdminEntity } from './admin.entity';
import { AnnouncementEntity } from './announcement.entity';

@Entity('programs')
export class ProgramEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  host: string;

  @Column({ type: 'varchar' })
  organizer: string;

  @Column({ name: 'activity_start_date', type: 'date' })
  activityStartDate: Date;

  @Column({ name: 'activity_end_date', type: 'date' })
  activityEndDate: Date;

  @Column({ name: 'region_sido', type: 'varchar' })
  regionSido: string;

  @Column({ name: 'region_sigungu', type: 'varchar', nullable: true })
  regionSigungu: string | null;

  @Column({ type: 'simple-json', nullable: true })
  benefits: string[] | null;

  @Column({ name: 'created_by_id', type: 'uuid' })
  createdById: string;

  @ManyToOne(() => AdminEntity)
  @JoinColumn({ name: 'created_by_id' })
  createdBy: AdminEntity;

  @OneToMany(() => AnnouncementEntity, (announcement) => announcement.program)
  announcements: AnnouncementEntity[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
