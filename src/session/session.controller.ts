/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// session/session.controller.ts
import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Request,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SessionService } from './session.service';
import { StartSessionDto } from './dto/start-session.dto';
import { HeartbeatDto } from './dto/heartbeat.dto';
import { EndSessionDto } from './dto/end-session.dto';

@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post('start')
  async start(@Request() req, @Body() dto: StartSessionDto) {
    const idleRate = await this.sessionService.getIdleRate(req.user.id);
    return this.sessionService.start(req.user.id, dto, idleRate);
  }

  @Post('heartbeat')
  heartbeat(@Request() req, @Body() dto: HeartbeatDto) {
    return this.sessionService.heartbeat(req.user.id, dto);
  }

  @Post('end')
  end(@Request() req, @Body() dto: EndSessionDto) {
    return this.sessionService.end(req.user.id, dto);
  }

  @Get('active')
  getActive(@Request() req) {
    return this.sessionService.findActive(req.user.id);
  }

  @Get('history')
  getHistory(
    @Request() req,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ) {
    return this.sessionService.getHistory(req.user.id, +page, +limit);
  }

  @Get('stats')
  getStats(@Request() req) {
    return this.sessionService.getStats(req.user.id);
  }

  @Post('collect-idle')
  async collectIdle(@Request() req) {
    const session = await this.sessionService.findActive(req.user.id);
    if (!session) {
      return { collected: 0, message: 'No hay sesión activa' };
    }
    const before = session.idleEarned;
    await this.sessionService.collectIdleIncome(session);
    const updated = await this.sessionService.findActive(req.user.id);
    const collected = (updated?.idleEarned ?? 0) - before;
    return { collected, idleEarned: updated?.idleEarned ?? 0 };
  }
}
