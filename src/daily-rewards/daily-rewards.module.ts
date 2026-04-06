// daily-rewards/daily-rewards.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  DailyRewardConfig,
  UserDailyReward,
  DailyRewardClaim,
} from './entities/daily-reward.entity';
import { DailyRewardsService } from './daily-rewards.service';
import { DailyRewardsController } from './daily-rewards.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DailyRewardConfig,
      UserDailyReward,
      DailyRewardClaim,
    ]),
    UserModule,
  ],
  providers: [DailyRewardsService],
  controllers: [DailyRewardsController],
  exports: [DailyRewardsService],
})
export class DailyRewardsModule {}
