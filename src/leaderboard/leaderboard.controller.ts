/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardPeriod } from './entities/leaderboard.entity';

@UseGuards(JwtAuthGuard)
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get('top')
  getTopUsers(@Query('period') period: LeaderboardPeriod = 'all_time') {
    return this.leaderboardService.getTopUsers(period);
  }

  @Get('me')
  getMyRank(
    @Request() req,
    @Query('period') period: LeaderboardPeriod = 'all_time',
  ) {
    return this.leaderboardService.getUserRank(req.user.id, period);
  }
}
