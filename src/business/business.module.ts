// business/business.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Business } from './entities/business.entity';
import { BusinessService } from './business.service';
import { BusinessController } from './business.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Business]), UserModule],
  controllers: [BusinessController],
  providers: [BusinessService],
  exports: [BusinessService], // Session y Event lo usan
})
export class BusinessModule {}
