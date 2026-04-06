/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
// event/event-dispatcher.service.ts
// Cron que dispara eventos aleatorios según el ciclo económico
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  GameEvent,
  EventType,
  EVENT_CATALOG,
} from './entities/game-event.entity';
import { EconomyService } from '../economy/economy.service';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class EventDispatcherService {
  private readonly logger = new Logger(EventDispatcherService.name);

  constructor(
    @InjectRepository(GameEvent) private eventRepo: Repository<GameEvent>,
    private economyService: EconomyService,
    private userService: UserService,
  ) {}

  // Cada 30 min evalúa si debe disparar eventos a usuarios activos
  @Cron(CronExpression.EVERY_30_MINUTES)
  async dispatchEvents() {
    const economy = await this.economyService.getCurrent();
    if (Math.random() > economy.eventProbability) return;

    // obtener usuarios activos en la última hora
    // const cutoff = new Date(Date.now() - 3600 * 1000);
    // const users = await this.userService.findRecentlyActive(cutoff);

    const types = Object.values(EventType);
    const type = types[Math.floor(Math.random() * types.length)];
    const catalog = EVENT_CATALOG[type];

    for (const user of users) {
      const expiresAt =
        catalog.durationMin > 0
          ? new Date(Date.now() + catalog.durationMin * 60000)
          : undefined;
      await this.eventRepo.save(
        this.eventRepo.create({ userId: user.id, type, expiresAt }),
      );
    }
    this.logger.log(`Evento ${type} disparado a ${users.length} usuarios`);
  }

  // Aplica impacto al resolver o expirar
  async applyImpact(event: GameEvent) {
    const catalog = EVENT_CATALOG[event.type];
    const [key, val] = catalog.impact.split(':');
    const pct = parseFloat(val);

    if (key === 'wallet') {
      const user = await this.userService.findById(event.userId);
      const amount = Math.abs(parseFloat((user.balance * pct).toFixed(2)));
      if (pct < 0)
        await this.userService.updateWallet(event.userId, {
          amount,
          operation: WalletOperation.DEBIT,
          reason: event.type,
        });
    }
    // otros keys (income_mult, business_damage, etc.) los manejan Business/Investment
  }
}
