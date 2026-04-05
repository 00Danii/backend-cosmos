import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameSession } from './entities/game-session.entity';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { User } from 'src/users/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GameSession, User])],
  providers: [GameService],
  controllers: [GameController],
})
export class GameModule {}
