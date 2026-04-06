/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
// user/user.controller.ts
import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UserService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateWalletDto } from './dto/update-wallet.dto';

@UseGuards(JwtAuthGuard)
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  getProfile(@Request() req) {
    return this.userService.findById(req.user.id);
  }

  @Patch('me')
  updateProfile(@Request() req, @Body() dto: UpdateUserDto) {
    return this.userService.update(req.user.id, dto);
  }

  @Get('me/wallet')
  getWallet(@Request() req) {
    return this.userService.findById(req.user.id);
  }

  @Patch('me/wallet')
  updateWallet(@Request() req, @Body() dto: UpdateWalletDto) {
    return this.userService.updateWallet(req.user.id, dto);
  }

  @Get('me/stats')
  getStats(@Request() req) {
    return this.userService.getStats(req.user.id);
  }

  @Delete('me')
  remove(@Request() req) {
    return this.userService.remove(req.user.id);
  }
}
