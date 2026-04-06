// investment/investment.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Investment,
  InvestmentType,
  InvestmentStatus,
  INVESTMENT_PROFILES,
} from './entities/investment.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';
import { EconomyService } from '../economy/economy.service';

@Injectable()
export class InvestmentService {
  constructor(
    @InjectRepository(Investment) private repo: Repository<Investment>,
    private userService: UserService,
    private economyService: EconomyService,
  ) {}

  async open(userId: string, type: InvestmentType, amount: number) {
    const profile = INVESTMENT_PROFILES[type];
    const economy = await this.economyService.getCurrent();

    // retorno aleatorio ajustado por ciclo económico
    const base =
      profile.minReturn +
      Math.random() * (profile.maxReturn - profile.minReturn);
    const rate = parseFloat((base * economy.incomeMultiplier).toFixed(4));
    const matures = new Date(Date.now() + profile.durationHours * 3600 * 1000);

    await this.userService.updateWallet(userId, {
      amount,
      operation: WalletOperation.INVEST,
      reason: 'investment_open',
    });
    return this.repo.save(
      this.repo.create({
        userId,
        type,
        amount,
        returnRate: rate,
        maturesAt: matures,
        status: InvestmentStatus.OPEN,
      }),
    );
  }

  async close(userId: string, investmentId: string) {
    const inv = await this.repo.findOneBy({ id: investmentId, userId });
    if (!inv || inv.status !== InvestmentStatus.OPEN)
      throw new NotFoundException();
    if (new Date() < inv.maturesAt)
      throw new BadRequestException('Inversión aún no madura');

    inv.returnAmount = parseFloat(
      (inv.amount * (1 + inv.returnRate)).toFixed(2),
    );
    inv.status = InvestmentStatus.CLOSED;
    inv.closedAt = new Date();
    await this.userService.updateWallet(userId, {
      amount: inv.returnAmount,
      operation: WalletOperation.CREDIT,
      reason: 'investment_return',
    });
    await this.userService.addXp(userId, Math.floor(inv.amount / 100));
    return this.repo.save(inv);
  }

  async getPortfolio(userId: string) {
    return this.repo.findBy({ userId, status: InvestmentStatus.OPEN });
  }
  async getHistory(userId: string) {
    return this.repo.find({ where: { userId }, order: { openedAt: 'DESC' } });
  }
}
