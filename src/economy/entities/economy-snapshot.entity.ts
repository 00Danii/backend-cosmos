// economy/economy-snapshot.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

export enum EconomicCycle {
  BOOM = 'boom', // ingresos +20%
  STABLE = 'stable',
  RECESSION = 'recession', // ingresos -15%
  CRISIS = 'crisis', // ingresos -35%, eventos negativos más frecuentes
}

@Entity('economy_snapshots')
export class EconomySnapshot {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column({ type: 'text', default: EconomicCycle.STABLE })
  cycle: EconomicCycle = EconomicCycle.BOOM;
  @Column({ type: 'decimal', default: 0.02, precision: 5, scale: 4 })
  inflationRate!: number; // 0.02 = 2%
  @Column({ type: 'decimal', default: 1.0, precision: 5, scale: 2 })
  incomeMultiplier!: number;
  @Column({ type: 'decimal', default: 1.0, precision: 5, scale: 2 })
  costMultiplier!: number;
  @Column({ type: 'decimal', default: 0.15, precision: 5, scale: 4 })
  eventProbability!: number; // prob. de evento aleatorio/hora
  @CreateDateColumn()
  createdAt!: Date;
}
