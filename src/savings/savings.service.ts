// savings/savings.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SavingsAccount,
  SavingsTransaction,
} from './entities/savings-account.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class SavingsService {
  constructor(
    @InjectRepository(SavingsAccount)
    private accountRepo: Repository<SavingsAccount>,
    @InjectRepository(SavingsTransaction)
    private transactionRepo: Repository<SavingsTransaction>,
    private userService: UserService,
  ) {}

  async getOrCreateAccount(userId: string): Promise<SavingsAccount> {
    let account = await this.accountRepo.findOneBy({ userId });
    if (!account) {
      account = this.accountRepo.create({
        userId,
        balance: 0,
        interestRate: 0.05, // 5% base rate
      });
      await this.accountRepo.save(account);
    }
    return account;
  }

  async deposit(userId: string, amount: number): Promise<SavingsAccount> {
    const account = await this.getOrCreateAccount(userId);

    // Debit from user wallet
    await this.userService.updateWallet(userId, {
      amount,
      operation: WalletOperation.DEBIT,
      reason: 'savings_deposit',
    });

    account.balance += amount;
    account.streakDays = 0; // Reset streak on deposit (optional design choice)

    await this.accountRepo.save(account);
    await this.logTransaction(account.id, 'DEPOSIT', amount, account.balance);

    return account;
  }

  async withdraw(userId: string, amount: number): Promise<SavingsAccount> {
    const account = await this.accountRepo.findOneBy({ userId });
    if (!account) throw new NotFoundException('Cuenta de ahorro no encontrada');

    if (account.balance < amount)
      throw new BadRequestException('Saldo insuficiente en ahorros');

    account.balance -= amount;
    account.lastWithdrawalAt = new Date();
    account.streakDays = 0; // Reset streak on withdrawal

    await this.accountRepo.save(account);
    await this.logTransaction(account.id, 'WITHDRAWAL', amount, account.balance);

    // Credit to user wallet
    await this.userService.updateWallet(userId, {
      amount,
      operation: WalletOperation.CREDIT,
      reason: 'savings_withdrawal',
    });

    return account;
  }

  async getAccount(userId: string): Promise<SavingsAccount> {
    return this.getOrCreateAccount(userId);
  }

  async getTransactions(
    userId: string,
    page = 1,
    limit = 20,
  ): Promise<{ items: SavingsTransaction[]; total: number; page: number }> {
    const account = await this.getOrCreateAccount(userId);
    const [items, total] = await this.transactionRepo.findAndCount({
      where: { accountId: account.id },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page };
  }

  async getStats(userId: string) {
    const account = await this.getOrCreateAccount(userId);
    const transactions = await this.transactionRepo.findBy({
      accountId: account.id,
    });

    const totalDeposits = transactions
      .filter((t) => t.type === 'DEPOSIT')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalWithdrawals = transactions
      .filter((t) => t.type === 'WITHDRAWAL')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalInterest = transactions
      .filter((t) => t.type === 'INTEREST')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      balance: account.balance,
      interestRate: account.interestRate,
      streakDays: account.streakDays,
      totalInterestEarned: account.totalInterestEarned,
      totalDeposits,
      totalWithdrawals,
      totalInterest,
    };
  }

  private async logTransaction(
    accountId: string,
    type: 'DEPOSIT' | 'WITHDRAWAL' | 'INTEREST',
    amount: number,
    balanceAfter: number,
    description?: string,
  ): Promise<void> {
    await this.transactionRepo.save(
      this.transactionRepo.create({
        accountId,
        type,
        amount,
        balanceAfter,
        description,
      }),
    );
  }

  // Daily interest accrual at midnight
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async accrueDailyInterest() {
    const accounts = await this.accountRepo.find();

    for (const account of accounts) {
      if (account.balance <= 0) continue;

      // Daily interest = (balance * annualRate) / 365
      const dailyRate = account.interestRate / 365;
      const interest = parseFloat(
        (account.balance * dailyRate).toFixed(2),
      );

      if (interest <= 0) continue;

      // Streak bonus: +1% per day without withdrawal (max +10%)
      const streakBonus = Math.min(account.streakDays * 0.01, 0.1);
      const bonusInterest = parseFloat(
        (interest * streakBonus).toFixed(2),
      );

      const totalInterest = interest + bonusInterest;

      account.balance += totalInterest;
      account.totalInterestEarned += totalInterest;
      account.lastInterestAccrual = new Date();
      account.streakDays += 1;

      await this.accountRepo.save(account);
      await this.logTransaction(
        account.id,
        'INTEREST',
        totalInterest,
        account.balance,
        `Interest + streak bonus (${streakBonus * 100}%)`,
      );

      // Update user's total earned
      const user = await this.userService.findById(account.userId);
      await this.userService.updateWallet(account.userId, {
        amount: totalInterest,
        operation: WalletOperation.CREDIT,
        reason: 'savings_interest',
      });
    }
  }
}
