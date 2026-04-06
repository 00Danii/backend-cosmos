import { Controller, Get, Query } from '@nestjs/common';
import { EconomyService } from './economy.service';

@Controller('economy')
export class EconomyController {
  constructor(private readonly economyService: EconomyService) {}

  @Get()
  getCurrent() {
    return this.economyService.getCurrent();
  }

  @Get('history')
  getHistory(@Query('limit') limit = '24') {
    return this.economyService.getHistory(+limit);
  }
}
