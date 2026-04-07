/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
// savings/savings.controller.ts
import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { SavingsService } from './savings.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { DepositDto } from './dto/deposit.dto';
import { WithdrawDto } from './dto/withdraw.dto';

@Controller('savings')
@UseGuards(JwtAuthGuard)
export class SavingsController {
  constructor(private readonly savingsService: SavingsService) {}

  @Get()
  getAccount(@Request() req: any) {
    return this.savingsService.getAccount(req.user.sub);
  }

  @Get('stats')
  getStats(@Request() req: any) {
    return this.savingsService.getStats(req.user.sub);
  }

  @Get('transactions')
  getTransactions(
    @Request() req: any,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.savingsService.getTransactions(req.user.sub, page, limit);
  }

  @Post('deposit')
  deposit(@Request() req: any, @Body() dto: DepositDto) {
    return this.savingsService.deposit(req.user.sub, dto.amount);
  }

  @Post('withdraw')
  withdraw(@Request() req: any, @Body() dto: WithdrawDto) {
    return this.savingsService.withdraw(req.user.sub, dto.amount);
  }
}
