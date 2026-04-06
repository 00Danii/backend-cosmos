// savings/savings-account.entity.ts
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

@Entity('savings_accounts')
export class SavingsAccount {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  balance!: number;

  @Column({ type: 'decimal', default: 0.05, precision: 5, scale: 4 })
  interestRate!: number; // 5% base annual rate

  @Column({ type: 'datetime', nullable: true })
  lastInterestAccrual!: Date;

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  totalInterestEarned!: number;

  @Column({ default: 0 })
  streakDays!: number; // días consecutivos sin retirar

  @Column({ type: 'datetime', nullable: true })
  lastWithdrawalAt!: Date;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

@Entity('savings_transactions')
export class SavingsTransaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  accountId!: string;

  @ManyToOne(() => SavingsAccount, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'accountId' })
  account!: SavingsAccount;

  @Column({ type: 'text' })
  type!: 'DEPOSIT' | 'WITHDRAWAL' | 'INTEREST';

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount!: number;

  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  balanceAfter!: number;

  @Column({ nullable: true })
  description!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
