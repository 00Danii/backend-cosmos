// database/database.seeder.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mission, MissionType } from 'src/mission/entities/mission.entity';
import {
  DailyRewardConfig,
  RewardType,
} from 'src/daily-rewards/entities/daily-reward.entity';

@Injectable()
export class DatabaseSeeder implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeeder.name);

  constructor(
    @InjectRepository(Mission)
    private missionRepo: Repository<Mission>,
    @InjectRepository(DailyRewardConfig)
    private rewardConfigRepo: Repository<DailyRewardConfig>,
  ) {}

  async onModuleInit() {
    await this.seedMissions();
    await this.seedDailyRewards();
  }

  private async seedMissions() {
    const count = await this.missionRepo.count();
    if (count > 0) {
      this.logger.log('Missions already seeded, skipping...');
      return;
    }

    const missions: Partial<Mission>[] = [
      // Daily Missions
      {
        title: 'Primer Ahorro',
        description: 'Ahorra $100 en tu cuenta de ahorros',
        type: MissionType.DAILY,
        actionKey: 'save_amount',
        targetValue: 100,
        rewardXp: 50,
        rewardCash: 25,
        isActive: true,
      },
      {
        title: 'Inversionista Novato',
        description: 'Invierte $50 en cualquier instrumento',
        type: MissionType.DAILY,
        actionKey: 'invest_amount',
        targetValue: 50,
        rewardXp: 75,
        rewardCash: 30,
        isActive: true,
      },
      {
        title: 'Emprendedor',
        description: 'Compra tu primer negocio',
        type: MissionType.DAILY,
        actionKey: 'business_purchase',
        targetValue: 1,
        rewardXp: 100,
        rewardCash: 50,
        isActive: true,
      },
      {
        title: 'Sesión Activa',
        description: 'Juega durante 5 minutos',
        type: MissionType.DAILY,
        actionKey: 'play_time',
        targetValue: 5,
        rewardXp: 30,
        rewardCash: 20,
        isActive: true,
      },
      {
        title: 'Recolector Idle',
        description: 'Recolecta $50 de ingresos pasivos',
        type: MissionType.DAILY,
        actionKey: 'idle_collect',
        targetValue: 50,
        rewardXp: 40,
        rewardCash: 25,
        isActive: true,
      },
      {
        title: 'Educación Financiera',
        description: 'Desbloquea una habilidad del árbol',
        type: MissionType.DAILY,
        actionKey: 'skill_unlock',
        targetValue: 1,
        rewardXp: 60,
        rewardCash: 35,
        isActive: true,
      },
    ];

    await this.missionRepo.save(missions);
    this.logger.log(`Seeded ${missions.length} missions`);
  }

  private async seedDailyRewards() {
    const count = await this.rewardConfigRepo.count();
    if (count > 0) {
      this.logger.log('Daily rewards config already seeded, skipping...');
      return;
    }

    // Weekly reward configuration (day 1-7, where 1 = Sunday, 7 = Saturday)
    const rewards: Partial<DailyRewardConfig>[] = [
      {
        dayNumber: 1, // Sunday
        rewardType: RewardType.CASH,
        rewardValue: 100,
        description: 'Domingo: Bono de inicio de semana',
      },
      {
        dayNumber: 2, // Monday
        rewardType: RewardType.XP,
        rewardValue: 50,
        description: 'Lunes: Experiencia extra',
      },
      {
        dayNumber: 3, // Tuesday
        rewardType: RewardType.CASH,
        rewardValue: 150,
        description: 'Martes: Recompensa de mitad de semana',
      },
      {
        dayNumber: 4, // Wednesday
        rewardType: RewardType.BOOST,
        rewardValue: 75,
        description: 'Miércoles: Impulso de productividad',
      },
      {
        dayNumber: 5, // Thursday
        rewardType: RewardType.CASH,
        rewardValue: 200,
        description: 'Jueves: Bono casi fin de semana',
      },
      {
        dayNumber: 6, // Friday
        rewardType: RewardType.XP,
        rewardValue: 100,
        description: 'Viernes: Experiencia de fin de semana',
      },
      {
        dayNumber: 7, // Saturday
        rewardType: RewardType.CASH,
        rewardValue: 300,
        description: 'Sábado: Gran recompensa semanal',
      },
    ];

    await this.rewardConfigRepo.save(rewards);
    this.logger.log(`Seeded ${rewards.length} daily reward configs`);
  }
}
