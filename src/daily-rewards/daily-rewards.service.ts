// daily-rewards/daily-rewards.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  DailyRewardConfig,
  UserDailyReward,
  DailyRewardClaim,
  RewardType,
} from './entities/daily-reward.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class DailyRewardsService {
  constructor(
    @InjectRepository(DailyRewardConfig)
    private configRepo: Repository<DailyRewardConfig>,
    @InjectRepository(UserDailyReward)
    private userRewardRepo: Repository<UserDailyReward>,
    @InjectRepository(DailyRewardClaim)
    private claimRepo: Repository<DailyRewardClaim>,
    private userService: UserService,
  ) {}

  async getRewardsConfig(): Promise<DailyRewardConfig[]> {
    return this.configRepo.find({ order: { dayNumber: 'ASC' } });
  }

  async getUserProgress(userId: string): Promise<{
    canClaim: boolean;
    currentStreak: number;
    longestStreak: number;
    nextAvailableAt: Date;
    todayReward: DailyRewardConfig;
  }> {
    let userReward = await this.userRewardRepo.findOneBy({ userId });

    if (!userReward) {
      userReward = this.userRewardRepo.create({
        userId,
        currentStreak: 0,
        longestStreak: 0,
        nextAvailableAt: new Date(),
      });
      await this.userRewardRepo.save(userReward);
    }

    const now = new Date();
    const canClaim = now >= userReward.nextAvailableAt;
    const dayOfWeek = now.getDay(); // 0-6 (Sunday-Saturday)
    const todayReward =
      (await this.configRepo.findOneBy({ dayNumber: dayOfWeek + 1 })) ||
      this.configRepo.create({
        dayNumber: 1,
        rewardType: RewardType.CASH,
        rewardValue: 100,
        description: 'Daily bonus',
      });

    return {
      canClaim,
      currentStreak: userReward.currentStreak,
      longestStreak: userReward.longestStreak,
      nextAvailableAt: userReward.nextAvailableAt,
      todayReward,
    };
  }

  async claimReward(userId: string): Promise<{
    rewardType: RewardType;
    rewardValue: number;
    streakBonus: number;
    newStreak: number;
  }> {
    const userReward = await this.userRewardRepo.findOneBy({ userId });
    if (!userReward) {
      throw new BadRequestException('Usuario no encontrado');
    }

    const now = new Date();
    if (now < userReward.nextAvailableAt) {
      throw new BadRequestException(
        `Recompensa disponible en ${userReward.nextAvailableAt.toISOString()}`,
      );
    }

    // Get today's reward
    const dayOfWeek = now.getDay();
    const todayConfig = await this.configRepo.findOneBy({
      dayNumber: dayOfWeek + 1,
    });

    if (!todayConfig) {
      throw new BadRequestException(
        'Configuración de recompensa no encontrada',
      );
    }

    // Calculate streak bonus (10% per day, max 50%)
    const streakBonus = Math.min(userReward.currentStreak * 0.1, 0.5);
    const bonusAmount = todayConfig.rewardValue * streakBonus;
    const totalReward = todayConfig.rewardValue + bonusAmount;

    // Apply reward based on type
    await this.applyReward(userId, todayConfig.rewardType, totalReward);

    // Update user progress
    userReward.lastClaimedAt = now;
    userReward.currentStreak += 1;
    if (userReward.currentStreak > userReward.longestStreak) {
      userReward.longestStreak = userReward.currentStreak;
    }
    userReward.nextAvailableAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await this.userRewardRepo.save(userReward);

    // Log claim
    await this.claimRepo.save(
      this.claimRepo.create({
        userId,
        dayNumber: dayOfWeek + 1,
        rewardType: todayConfig.rewardType,
        rewardValue: totalReward,
        streakBonus,
      }),
    );

    return {
      rewardType: todayConfig.rewardType,
      rewardValue: totalReward,
      streakBonus,
      newStreak: userReward.currentStreak,
    };
  }

  async getClaimHistory(
    userId: string,
    page = 1,
    limit = 30,
  ): Promise<{ items: DailyRewardClaim[]; total: number; page: number }> {
    const [items, total] = await this.claimRepo.findAndCount({
      where: { userId },
      order: { claimedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page };
  }

  private async applyReward(
    userId: string,
    type: RewardType,
    value: number,
  ): Promise<void> {
    switch (type) {
      case RewardType.CASH:
        await this.userService.updateWallet(userId, {
          amount: value,
          operation: WalletOperation.CREDIT,
          reason: 'daily_reward',
        });
        break;
      case RewardType.XP:
        await this.userService.addXp(userId, Math.floor(value));
        break;
      case RewardType.BOOST:
        // Apply temporary boost (could be handled by a separate buff system)
        await this.userService.addXp(userId, Math.floor(value));
        break;
      case RewardType.FREE_SPIN:
        // Could be used for a gacha/lottery system
        await this.userService.updateWallet(userId, {
          amount: value,
          operation: WalletOperation.CREDIT,
          reason: 'free_spin_reward',
        });
        break;
    }
  }
}
