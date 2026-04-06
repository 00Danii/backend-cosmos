// mission/mission.entity.ts — catálogo de misiones
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

export enum MissionType {
  DAILY = 'daily',
  WEEKLY = 'weekly',
}

@Entity('missions')
export class Mission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  title!: string;
  @Column()
  description!: string;
  @Column({ type: 'text' })
  type!: MissionType;
  @Column()
  actionKey!: string; // 'save_amount' | 'invest' | 'play_session' | 'unlock_skill'
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  targetValue!: number;
  @Column({ type: 'decimal', default: 0, precision: 10, scale: 2 })
  rewardXp!: number;
  @Column({ type: 'decimal', default: 0, precision: 10, scale: 2 })
  rewardCash!: number;
  @Column({ default: true })
  isActive!: boolean;
}
