import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserEntity } from './user.entity';
import { AdminEntity } from './admin.entity';

@Entity('user_tags')
export class UserTagEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'user_id' })
  user: UserEntity;

  @Column({ name: 'tag_type', type: 'varchar' })
  tagType: string;

  @Column({ name: 'tag_value', type: 'varchar', nullable: true })
  tagValue: string | null;

  @Column({ name: 'updated_by_id', type: 'uuid' })
  updatedById: string;

  @ManyToOne(() => AdminEntity)
  @JoinColumn({ name: 'updated_by_id' })
  updatedBy: AdminEntity;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
