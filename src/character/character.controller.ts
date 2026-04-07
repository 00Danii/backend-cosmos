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
import { CharacterService } from './character.service';

@UseGuards(JwtAuthGuard)
@Controller('character')
export class CharacterController {
  constructor(private readonly characterService: CharacterService) {}

  @Get('skills')
  getSkillTree(@Request() req) {
    return this.characterService.getTree(req.user.id);
  }

  @Post('skills/:skillId')
  unlockSkill(@Request() req, @Param('skillId') skillId: string) {
    return this.characterService.unlock(req.user.id, skillId);
  }

  @Get('effects')
  getActiveEffects(@Request() req) {
    return this.characterService.getActiveEffects(req.user.id);
  }
}
