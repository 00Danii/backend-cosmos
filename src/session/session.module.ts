// session/session.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Session } from './entities/session.entity';
import { SessionService } from './session.service';
import { IdleService } from './idle.service';
import { SessionController } from './session.controller';
import { UserModule } from 'src/users/users.module';
import { BusinessModule } from 'src/business/business.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Session]),
    UserModule,
    BusinessModule,
  ],
  controllers: [SessionController],
  providers: [SessionService, IdleService],
  exports: [SessionService],
})
export class SessionModule {}
