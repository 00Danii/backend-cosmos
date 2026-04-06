// event/event.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameEvent } from './entities/game-event.entity';
import { EventService } from './event.service';
import { EventController } from './event.controller';
import { UserModule } from 'src/users/users.module';
import { EconomyModule } from '../economy/economy.module';

@Module({
  imports: [TypeOrmModule.forFeature([GameEvent]), UserModule, EconomyModule],
  controllers: [EventController],
  providers: [EventService, EventDispatcherService],
  exports: [EventService],
})
export class EventModule {}
