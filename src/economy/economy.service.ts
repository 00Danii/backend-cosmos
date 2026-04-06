// economy/economy.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import {
  EconomySnapshot,
  EconomicCycle,
} from './entities/economy-snapshot.entity';
const CYCLES = [
  EconomicCycle.BOOM,
  EconomicCycle.STABLE,
  EconomicCycle.STABLE,
  EconomicCycle.RECESSION,
  EconomicCycle.CRISIS,
];
const CYCLE_CONFIG = {
  boom: {
    incomeMultiplier: 1.2,
    costMultiplier: 1.05,
    inflationRate: 0.04,
    eventProbability: 0.1,
  },
  stable: {
    incomeMultiplier: 1.0,
    costMultiplier: 1.0,
    inflationRate: 0.02,
    eventProbability: 0.15,
  },
  recession: {
    incomeMultiplier: 0.85,
    costMultiplier: 1.15,
    inflationRate: 0.03,
    eventProbability: 0.25,
  },
  crisis: {
    incomeMultiplier: 0.65,
    costMultiplier: 1.35,
    inflationRate: 0.06,
    eventProbability: 0.4,
  },
};

@Injectable()
export class EconomyService {
  constructor(
    @InjectRepository(EconomySnapshot)
    private repo: Repository<EconomySnapshot>,
  ) {}

  async getCurrent(): Promise<EconomySnapshot> {
    const snap = await this.repo.findOne({
      where: {},
      order: { createdAt: 'DESC' },
    });
    if (!snap) return this.createSnapshot(EconomicCycle.STABLE);
    return snap;
  }

  // Cambia el ciclo económico cada hora con probabilidades ponderadas
  @Cron(CronExpression.EVERY_HOUR)
  async rotateCycle() {
    const next = CYCLES[Math.floor(Math.random() * CYCLES.length)];
    await this.createSnapshot(next);
  }

  private async createSnapshot(cycle: EconomicCycle) {
    return this.repo.save(this.repo.create({ cycle, ...CYCLE_CONFIG[cycle] }));
  }

  async getHistory(limit = 24) {
    return this.repo.find({ order: { createdAt: 'DESC' }, take: limit });
  }
}
