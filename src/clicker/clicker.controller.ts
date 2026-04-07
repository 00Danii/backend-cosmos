// clicker/clicker.controller.ts
import {
  Controller,
  Post,
  Get,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ClickerService } from './clicker.service';

@UseGuards(JwtAuthGuard)
@Controller('clicker')
export class ClickerController {
  constructor(private readonly clickerService: ClickerService) {}

  @Post('click')
  async handleClick(@Request() req) {
    try {
      return this.clickerService.handleClick(req.user.id);
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }

  @Get('energy')
  async getEnergy(@Request() req) {
    return this.clickerService.getEnergyState(req.user.id);
  }

  @Post('energy-upgrade')
  async buyEnergyUpgrade(@Request() req) {
    return this.clickerService.buyEnergyUpgrade(req.user.id);
  }
}
