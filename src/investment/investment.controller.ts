/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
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
import { InvestmentService } from './investment.service';
import { InvestmentType } from './entities/investment.entity';

@UseGuards(JwtAuthGuard)
@Controller('investment')
export class InvestmentController {
  constructor(private readonly investmentService: InvestmentService) {}

  @Get('portfolio')
  getPortfolio(@Request() req) {
    return this.investmentService.getPortfolio(req.user.id);
  }

  @Get('history')
  getHistory(@Request() req) {
    return this.investmentService.getHistory(req.user.id);
  }

  @Post('open/:type')
  openInvestment(
    @Request() req,
    @Param('type') type: InvestmentType,
    @Body() body: { amount: number },
  ) {
    return this.investmentService.open(req.user.id, type, body.amount);
  }

  @Post('close/:id')
  closeInvestment(@Request() req, @Param('id') id: string) {
    return this.investmentService.close(req.user.id, id);
  }
}
