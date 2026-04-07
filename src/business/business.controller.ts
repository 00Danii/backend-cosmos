/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { BusinessService } from './business.service';
import { BusinessType } from './entities/business.entity';

@UseGuards(JwtAuthGuard)
@Controller('business')
export class BusinessController {
  constructor(private readonly businessService: BusinessService) {}

  @Get()
  findAll(@Request() req) {
    return this.businessService.findAll(req.user.id);
  }

  @Get('idle-rate')
  getIdleRate(@Request() req) {
    return this.businessService.getIdleRate(req.user.id).then((rate) => ({
      idleRate: rate,
    }));
  }

  @Post('purchase/:type')
  purchase(@Request() req, @Param('type') type: BusinessType) {
    return this.businessService.purchase(req.user.id, type);
  }

  @Post('upgrade/:id')
  upgrade(@Request() req, @Param('id') id: string) {
    return this.businessService.upgrade(req.user.id, id);
  }
}
