import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class GameSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ default: 0 })
  tick!: number;

  @Column({ type: 'float', default: 1 })
  multiplier!: number;

  @Column({ type: 'float', default: 0 })
  reward!: number;

  @Column({ default: 10 })
  bet!: number;

  @Column({ default: false })
  crashed!: boolean;

  @Column({ type: 'float', default: 1 })
  riskModifier!: number;
}
