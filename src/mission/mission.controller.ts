/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { MissionService } from './mission.service';

@UseGuards(JwtAuthGuard)
@Controller('mission')
export class MissionController {
  constructor(private readonly missionService: MissionService) {}

  @Get()
  getDailyMissions(@Request() req) {
    return this.missionService.getDailyMissions(req.user.id);
  }

  @Post(':id/claim')
  claimReward(@Request() req, @Param('id') id: string) {
    return this.missionService.claim(req.user.id, id);
  }

  @Get('catalog')
  getMissionCatalog() {
    return this.missionService.getCatalog();
  }
}
