/* eslint-disable @typescript-eslint/no-unsafe-return */
// event/game-event.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

export enum EventType {
  INFLATION = 'inflation',
  ECONOMIC_CRISIS = 'economic_crisis',
  BUSINESS_FIRE = 'business_fire',
  EARTHQUAKE = 'earthquake',
  INVESTMENT_OPP = 'investment_opportunity',
  TAX_AUDIT = 'tax_audit',
  VIRAL_PRODUCT = 'viral_product',
}

export const EVENT_CATALOG = {
  inflation: {
    label: 'Inflación',
    impact: 'wallet:-0.05',
    durationMin: 60,
    negative: true,
  },
  economic_crisis: {
    label: 'Crisis económica',
    impact: 'income_mult:-0.30',
    durationMin: 120,
    negative: true,
  },
  business_fire: {
    label: 'Incendio en negocio',
    impact: 'business_damage:0.40',
    durationMin: 0,
    negative: true,
  },
  earthquake: {
    label: 'Sismo',
    impact: 'all_assets:-0.20',
    durationMin: 30,
    negative: true,
  },
  investment_opportunity: {
    label: 'Oportunidad única',
    impact: 'invest_bonus:0.50',
    durationMin: 15,
    negative: false,
  },
  tax_audit: {
    label: 'Auditoría fiscal',
    impact: 'wallet:-0.10',
    durationMin: 0,
    negative: true,
  },
  viral_product: {
    label: 'Producto viral',
    impact: 'income_mult:+0.40',
    durationMin: 30,
    negative: false,
  },
};

export enum EventStatus {
  PENDING = 'pending',
  RESOLVED = 'resolved',
  EXPIRED = 'expired',
}

@Entity('game_events')
export class GameEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  userId!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;
  @Column({ type: 'text' })
  type!: EventType;
  @Column({ type: 'text', default: EventStatus.PENDING })
  status!: EventStatus;
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  impactAmount!: number;
  @Column({ nullable: true })
  resolvedAt!: Date;
  @Column({ nullable: true })
  expiresAt!: Date;
  @Column({ nullable: true })
  playerResponse!: string;
  @CreateDateColumn()
  triggeredAt!: Date;
}
