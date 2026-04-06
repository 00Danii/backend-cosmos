/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// daily-rewards/daily-rewards.controller.ts
import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { DailyRewardsService } from './daily-rewards.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('daily-rewards')
@UseGuards(JwtAuthGuard)
export class DailyRewardsController {
  constructor(private readonly dailyRewardsService: DailyRewardsService) {}

  @Get()
  getUserProgress(@Request() req: any) {
    return this.dailyRewardsService.getUserProgress(req.user.sub);
  }

  @Get('config')
  getConfig() {
    return this.dailyRewardsService.getRewardsConfig();
  }

  @Get('history')
  getHistory(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.dailyRewardsService.getClaimHistory(req.user.sub, page, limit);
  }

  @Post('claim')
  claimReward(@Request() req: any) {
    return this.dailyRewardsService.claimReward(req.user.sub);
  }
}
