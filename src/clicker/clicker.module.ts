// clicker/clicker.module.ts
import { Module } from '@nestjs/common';
import { ClickerController } from './clicker.controller';
import { ClickerService } from './clicker.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/users/entities/user.entity';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), UserModule],
  controllers: [ClickerController],
  providers: [ClickerService],
  exports: [ClickerService],
})
export class ClickerModule {}
