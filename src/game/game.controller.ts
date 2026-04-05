import { Controller, Post, Body } from '@nestjs/common';
import { GameService } from './game.service';

@Controller('game')
export class GameController {
  constructor(private service: GameService) {}

  @Post('start')
  start(@Body('userId') userId: string) {
    return this.service.startGame(userId);
  }

  @Post('action')
  action(
    @Body('sessionId') sessionId: string,
    @Body('type') type: string, // tick | boost | secure
  ) {
    return this.service.action(sessionId, type);
  }

  @Post('cashout')
  cashout(@Body('sessionId') sessionId: string) {
    return this.service.cashout(sessionId);
  }
}
