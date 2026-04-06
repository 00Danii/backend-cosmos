// daily-rewards/daily-reward.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

export enum RewardType {
  CASH = 'cash',
  XP = 'xp',
  BOOST = 'boost',
  FREE_SPIN = 'free_spin',
}

@Entity('daily_rewards_config')
export class DailyRewardConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  dayNumber!: number; // 1-7 for weekly cycle

  @Column({ type: 'text' })
  rewardType!: RewardType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rewardValue!: number;

  @Column({ nullable: true })
  description!: string;
}

@Entity('user_daily_rewards')
export class UserDailyReward {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'datetime', nullable: true })
  lastClaimedAt!: Date;

  @Column({ default: 0 })
  currentStreak!: number;

  @Column({ default: 0 })
  longestStreak!: number;

  @Column({ type: 'datetime' })
  nextAvailableAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

@Entity('daily_reward_claims')
export class DailyRewardClaim {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  dayNumber!: number;

  @Column({ type: 'text' })
  rewardType!: RewardType;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  rewardValue!: number;

  @Column({ default: 0 })
  streakBonus!: number;

  @CreateDateColumn()
  claimedAt!: Date;
}
