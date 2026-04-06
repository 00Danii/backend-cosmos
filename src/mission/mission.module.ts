// mission/mission.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Mission } from './entities/mission.entity';
import { UserMission } from './entities/user-mission.entity';
import { MissionService } from './mission.service';
import { MissionController } from './mission.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([Mission, UserMission]), UserModule],
  controllers: [MissionController],
  providers: [MissionService],
  exports: [MissionService], // Session, Investment, Business llaman trackProgress
})
export class MissionModule {}
