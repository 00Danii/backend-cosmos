// savings/savings.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  SavingsAccount,
  SavingsTransaction,
} from './entities/savings-account.entity';
import { SavingsService } from './savings.service';
import { SavingsController } from './savings.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SavingsAccount, SavingsTransaction]),
    UserModule,
  ],
  providers: [SavingsService],
  controllers: [SavingsController],
  exports: [SavingsService],
})
export class SavingsModule {}
