// business/business.service.ts
import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Business,
  BusinessType,
  BUSINESS_TIERS,
} from './entities/business.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class BusinessService {
  constructor(
    @InjectRepository(Business) private repo: Repository<Business>,
    private userService: UserService,
  ) {}

  async findAll(userId: string) {
    return this.repo.findBy({ userId });
  }

  async purchase(userId: string, type: BusinessType) {
    const tiers = BUSINESS_TIERS[type];
    const cost = tiers[0].cost;
    await this.userService.updateWallet(userId, {
      amount: cost,
      operation: WalletOperation.DEBIT,
      reason: 'business_purchase',
    });
    return this.repo.save(
      this.repo.create({
        userId,
        type,
        name: tiers[0].name,
        tier: 1,
        baseIncomePerMin: tiers[0].incomePerMin,
        purchasePrice: cost,
        incomeMultiplier: 1,
      }),
    );
  }

  async upgrade(userId: string, businessId: string) {
    const biz = await this.repo.findOneBy({ id: businessId, userId });
    if (!biz) throw new NotFoundException();
    if (biz.tier >= 5) throw new BadRequestException('Tier máximo alcanzado');
    const next = BUSINESS_TIERS[biz.type][biz.tier]; // tier es 1-based, array 0-based
    await this.userService.updateWallet(userId, {
      amount: next.cost,
      operation: WalletOperation.DEBIT,
      reason: 'business_upgrade',
    });
    biz.tier++;
    biz.name = next.name;
    biz.baseIncomePerMin = next.incomePerMin;
    biz.lastUpgradedAt = new Date();
    return this.repo.save(biz);
  }

  // Llamado por SessionService al iniciar sesión
  async getIdleRate(userId: string): Promise<number> {
    const businesses = await this.repo.findBy({ userId, isActive: true });
    return businesses.reduce(
      (sum, b) => sum + b.baseIncomePerMin * b.incomeMultiplier,
      0,
    );
  }

  // Llamado por EventService al aplicar eventos
  async applyMultiplier(
    userId: string,
    type: BusinessType | 'all',
    multiplier: number,
  ) {
    const where = type === 'all' ? { userId } : { userId, type };
    await this.repo.update(where, { incomeMultiplier: multiplier });
  }
}
