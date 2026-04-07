/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { EventService } from './event.service';

@UseGuards(JwtAuthGuard)
@Controller('event')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Get()
  getUserEvents(@Request() req) {
    return this.eventService.getUserEvents(req.user.id);
  }

  @Post(':id/resolve')
  resolveEvent(
    @Request() req,
    @Param('id') id: string,
    @Body() body: { response?: string },
  ) {
    return this.eventService.resolve(req.user.id, id, body.response);
  }

  @Get('catalog')
  getEventCatalog() {
    return this.eventService.getCatalog();
  }
}
