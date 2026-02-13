import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', nullable: true })
  passwordHash: string | null;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column({ name: 'birth_date', type: 'date' })
  birthDate: Date;

  @Column({ type: 'varchar' })
  gender: string;

  @Column({ type: 'varchar', nullable: true })
  residence: string | null;

  @Column({ name: 'profile_image', type: 'varchar', nullable: true })
  profileImage: string | null;

  @Column({ name: 'activity_status', type: 'varchar', default: 'DEFAULT' })
  activityStatus: string;

  @Column({ name: 'interested_regions', type: 'simple-array', nullable: true })
  interestedRegions: string[] | null;

  @Column({ name: 'desired_job', type: 'varchar', nullable: true })
  desiredJob: string | null;

  @Column({ type: 'varchar', nullable: true })
  skills: string | null;

  @Column({ name: 'auth_provider', type: 'varchar', default: 'EMAIL' })
  authProvider: string;

  @Column({ name: 'provider_id', type: 'varchar', nullable: true })
  providerId: string | null;

  @Column({ name: 'account_status', type: 'varchar', default: 'ACTIVE' })
  accountStatus: string;

  @Column({ name: 'marketing_consent', type: 'boolean', default: false })
  marketingConsent: boolean;

  @Column({ name: 'last_login_at', type: 'timestamptz', nullable: true })
  lastLoginAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
