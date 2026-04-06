// event/event.service.ts
import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import {
  GameEvent,
  EventType,
  EVENT_CATALOG,
  EventStatus,
} from './entities/game-event.entity';
import { EconomyService } from '../economy/economy.service';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class EventService {
  private readonly logger = new Logger(EventService.name);

  constructor(
    @InjectRepository(GameEvent) private eventRepo: Repository<GameEvent>,
    private economyService: EconomyService,
    private userService: UserService,
  ) {}

  // Get all pending/expired events for a user
  async getUserEvents(userId: string): Promise<GameEvent[]> {
    return this.eventRepo.find({
      where: { userId },
      order: { triggeredAt: 'DESC' },
    });
  }

  // Resolve an event (player makes a decision)
  async resolve(
    userId: string,
    eventId: string,
    playerResponse?: string,
  ): Promise<GameEvent> {
    const event = await this.eventRepo.findOneBy({ id: eventId, userId });
    if (!event) throw new NotFoundException('Evento no encontrado');
    if (event.status !== EventStatus.PENDING) {
      throw new BadRequestException('Evento ya resuelto o expirado');
    }

    // Check if expired
    if (event.expiresAt && new Date() > event.expiresAt) {
      event.status = EventStatus.EXPIRED;
      event.resolvedAt = new Date();
      return this.eventRepo.save(event);
    }

    // Apply impact
    await this.applyImpact(event);

    event.status = EventStatus.RESOLVED;
    event.resolvedAt = new Date();
    event.playerResponse = playerResponse ?? '';
    return this.eventRepo.save(event);
  }

  // Get event catalog (for frontend reference)
  getCatalog(): Record<string, unknown> {
    return EVENT_CATALOG;
  }

  // Auto-expire old events
  @Cron(CronExpression.EVERY_HOUR)
  async expireOldEvents(): Promise<void> {
    const now = new Date();
    const expired = await this.eventRepo.find({
      where: {
        status: EventStatus.PENDING,
        expiresAt: LessThan(now),
      },
    });

    for (const event of expired) {
      event.status = EventStatus.EXPIRED;
      event.resolvedAt = new Date();
      await this.eventRepo.save(event);
    }

    if (expired.length > 0) {
      this.logger.log(`Expired ${expired.length} events`);
    }
  }

  // Trigger event for specific user (called by EventDispatcher)
  async triggerForUser(userId: string, type: EventType): Promise<GameEvent> {
    const catalog = EVENT_CATALOG[type];
    const expiresAt =
      catalog.durationMin > 0
        ? new Date(Date.now() + catalog.durationMin * 60000)
        : undefined;

    return this.eventRepo.save(
      this.eventRepo.create({
        userId,
        type,
        expiresAt,
        status: EventStatus.PENDING,
      }),
    );
  }

  // Apply event impact to user
  async applyImpact(event: GameEvent): Promise<void> {
    const catalog = EVENT_CATALOG[event.type];
    const [key, val] = catalog.impact.split(':');
    const pct = parseFloat(val);

    if (key === 'wallet') {
      const user = await this.userService.findById(event.userId);
      const amount = Math.abs(parseFloat((user.balance * pct).toFixed(2)));
      if (pct < 0) {
        await this.userService.updateWallet(event.userId, {
          amount,
          operation: WalletOperation.DEBIT,
          reason: `event:${event.type}`,
        });
      }
    }
    // Other keys (income_mult, business_damage, etc.) handled by Business/Investment
  }
}
