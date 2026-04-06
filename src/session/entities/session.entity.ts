// session/session.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';
export enum SessionStatus {
  ACTIVE = 'active',
  CLOSED = 'closed', // cerrada normalmente por el usuario
  ABANDONED = 'abandoned', // cerrada por timeout de heartbeat
}

@Entity('sessions')
@Index(['userId', 'status']) // query frecuente: sesión activa de un user
export class Session {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  // ── Tiempos ─────────────────────────────────
  @CreateDateColumn()
  startedAt!: Date;

  @Column({ type: 'datetime', nullable: true })
  endedAt!: Date | null;

  @Column({ type: 'datetime', nullable: true })
  lastPingAt!: Date | null; // último heartbeat recibido

  @Column({ default: 0 })
  durationSeconds!: number; // calculado al cerrar

  // ── Estado ───────────────────────────────────
  @Column({ type: 'text', default: SessionStatus.ACTIVE })
  status!: SessionStatus;

  // ── Ingresos idle ────────────────────────────
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  idleIncomeRate!: number; // $/min al iniciar la sesión (snapshot)

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  idleEarned!: number; // total acumulado en esta sesión

  @Column({ type: 'datetime', nullable: true })
  lastIdleTickAt!: Date | null; // último momento en que se cobró idle

  // ── Acciones activas (tap/click) ─────────────
  @Column({ default: 0 })
  activeActions!: number; // contador de taps en la sesión

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  activeEarned!: number; // ingresos por acciones activas

  // ── Decisiones ──────────────────────────────
  @Column({ default: 0 })
  decisionsCount!: number; // cuántas decisiones financieras tomó

  @Column({ type: 'simple-json', nullable: true })
  decisionsSummary!: Record<string, number> | null;
  // { saved: 2, invested: 1, spent: 3 }

  // ── Dispositivo ──────────────────────────────
  @Column({ nullable: true })
  platform!: string; // 'ios' | 'android' | 'web'
}
