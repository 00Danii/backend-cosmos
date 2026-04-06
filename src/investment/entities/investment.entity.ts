// investment/investment.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

export enum InvestmentType {
  STOCKS = 'stocks', // riesgo alto, retorno alto
  BONDS = 'bonds', // riesgo bajo, retorno bajo
  CRYPTO = 'crypto', // riesgo muy alto, retorno muy alto
  REAL_ESTATE = 'real_estate', // riesgo medio, retorno medio
  SAVINGS = 'savings', // sin riesgo, retorno mínimo
}

export enum InvestmentStatus {
  OPEN = 'open',
  CLOSED = 'closed',
  LIQUIDATED = 'liquidated',
}

// Perfil de riesgo/retorno por tipo
export const INVESTMENT_PROFILES = {
  stocks: { minReturn: -0.3, maxReturn: 0.6, durationHours: 24, riskScore: 70 },
  bonds: { minReturn: 0.02, maxReturn: 0.08, durationHours: 72, riskScore: 15 },
  crypto: { minReturn: -0.6, maxReturn: 1.5, durationHours: 12, riskScore: 90 },
  real_estate: {
    minReturn: 0.05,
    maxReturn: 0.25,
    durationHours: 168,
    riskScore: 30,
  },
  savings: {
    minReturn: 0.01,
    maxReturn: 0.03,
    durationHours: 48,
    riskScore: 0,
  },
};

@Entity('investments')
export class Investment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  userId!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;
  @Column({ type: 'text' })
  type!: InvestmentType;
  @Column({ type: 'text', default: InvestmentStatus.OPEN })
  status!: InvestmentStatus;
  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  returnAmount!: number;
  @Column({ type: 'decimal', default: 0, precision: 6, scale: 4 })
  returnRate!: number;
  @Column({ type: 'datetime' })
  maturesAt!: Date;
  @Column({ nullable: true })
  closedAt!: Date;
  @CreateDateColumn()
  openedAt!: Date;
}
