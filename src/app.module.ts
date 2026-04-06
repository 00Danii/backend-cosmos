import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { SessionModule } from './session/session.module';
import { BusinessModule } from './business/business.module';
import { CharacterModule } from './character/character.module';
import { EconomyModule } from './economy/economy.module';
import { InvestmentModule } from './investment/investment.module';
import { EventModule } from './event/event.module';
import { MissionModule } from './mission/mission.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'db.sqlite',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    UserModule,
    AuthModule,
    SessionModule,
    BusinessModule,
    CharacterModule,
    EconomyModule,
    InvestmentModule,
    EventModule,
    MissionModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class AppModule {}
