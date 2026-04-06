/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
// mission/mission.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Mission, MissionType } from './entities/mission.entity';
import { UserMission, MissionStatus } from './entities/user-mission.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class MissionService {
  constructor(
    @InjectRepository(Mission) private missionRepo: Repository<Mission>,
    @InjectRepository(UserMission)
    private userMissionRepo: Repository<UserMission>,
    private userService: UserService,
  ) {}

  async getDailyMissions(userId: string) {
    const now = new Date();
    return this.userMissionRepo.find({
      where: { userId, expiresAt: MoreThan(now) },
      relations: ['mission'],
    });
  }

  // Llamado desde otros servicios al realizar acciones
  async trackProgress(userId: string, actionKey: string, value: number) {
    const active = await this.getDailyMissions(userId);
    for (const um of active) {
      if (
        um.mission.actionKey !== actionKey ||
        um.status !== MissionStatus.IN_PROGRESS
      )
        continue;
      um.currentValue += value;
      if (um.currentValue >= um.mission.targetValue) {
        um.status = MissionStatus.COMPLETED;
        um.completedAt = new Date();
      }
      await this.userMissionRepo.save(um);
    }
  }

  async claim(userId: string, userMissionId: string) {
    const um = await this.userMissionRepo.findOne({
      where: { id: userMissionId, userId },
      relations: ['mission'],
    });
    if (!um || um.status !== MissionStatus.COMPLETED) return;
    um.status = MissionStatus.CLAIMED;
    um.claimedAt = new Date();
    if (um.mission.rewardCash > 0)
      await this.userService.updateWallet(userId, {
        amount: um.mission.rewardCash,
        operation: WalletOperation.CREDIT,
        reason: 'mission_reward',
      });
    if (um.mission.rewardXp > 0)
      await this.userService.addXp(userId, um.mission.rewardXp);
    return this.userMissionRepo.save(um);
  }

  // Asigna misiones diarias a todos los usuarios cada día a las 00:00
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async assignDailyMissions() {
    const missions = await this.missionRepo.findBy({
      type: MissionType.DAILY,
      isActive: true,
    });
    const users = await this.userService.findAll();
    const tomorrow = new Date(Date.now() + 86400 * 1000);
    for (const user of users) {
      const picked = missions.sort(() => 0.5 - Math.random()).slice(0, 3); // 3 misiones al día
      for (const m of picked)
        await this.userMissionRepo.save(
          this.userMissionRepo.create({
            userId: user.id,
            missionId: m.id,
            expiresAt: tomorrow,
          }),
        );
    }
  }
}
