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

// idleRate lo proveerá BusinessModule una vez implementado.
// Por ahora se pasa como parámetro temporal hasta integrar.
const TEMP_IDLE_RATE = 10; // $10/min placeholder

@UseGuards(JwtAuthGuard)
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Post('start')
  start(@Request() req, @Body() dto: StartSessionDto) {
    return this.sessionService.start(req.user.id, dto, TEMP_IDLE_RATE);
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
}
