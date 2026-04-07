// user/user.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // ── Perfil ─────────────────────────────────
  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({ nullable: true })
  username!: string;

  @Column({ nullable: true })
  avatarUrl!: string;

  // ── Wallet ──────────────────────────────────
  @Column({ type: 'decimal', default: 500, precision: 12, scale: 2 })
  balance: number = 500; // saldo inicial de $500

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  totalEarned!: number;

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  totalSpent!: number;

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  savings!: number;

  // ── Progresión ──────────────────────────────
  @Column({ default: 1 })
  level!: number;

  @Column({ type: 'decimal', default: 0, precision: 10, scale: 2 })
  xp!: number;

  @Column({ default: 0 })
  streak!: number; // días consecutivos activo

  @Column({ type: 'datetime', nullable: true })
  lastActiveAt!: Date;

  // ── Métricas financieras ────────────────────
  @Column({ type: 'decimal', default: 0, precision: 5, scale: 2 })
  riskScore!: number; // 0–100

  @Column({ type: 'decimal', default: 0, precision: 5, scale: 2 })
  stabilityScore!: number; // 0–100

  @Column({ default: false })
  isActive!: boolean;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
