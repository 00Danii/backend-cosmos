// mission/user-mission.entity.ts — progreso por usuario
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { Mission } from './mission.entity';

export enum MissionStatus {
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CLAIMED = 'claimed',
}

@Entity('user_missions')
export class UserMission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  userId!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;
  @Column()
  missionId!: string;
  @ManyToOne(() => Mission)
  @JoinColumn({ name: 'missionId' })
  mission!: Mission;
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  currentValue!: number;
  @Column({ type: 'text', default: MissionStatus.IN_PROGRESS })
  status!: MissionStatus;
  @CreateDateColumn()
  assignedAt!: Date;
  @Column({ nullable: true })
  completedAt!: Date;
  @Column({ nullable: true })
  claimedAt!: Date;
  @Column({ type: 'datetime' })
  expiresAt!: Date;
}
