// database/database.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mission } from 'src/mission/entities/mission.entity';
import { DailyRewardConfig } from 'src/daily-rewards/entities/daily-reward.entity';
import { DatabaseSeeder } from './database.seeder';

@Module({
  imports: [TypeOrmModule.forFeature([Mission, DailyRewardConfig])],
  providers: [DatabaseSeeder],
  exports: [DatabaseSeeder],
})
export class DatabaseModule {}
