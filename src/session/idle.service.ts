/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// session/idle.service.ts
// Corre en background: cobra ingresos idle y limpia sesiones muertas
import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SessionService } from './session.service';
import { SessionStatus } from './entities/session.entity';

const HEARTBEAT_TIMEOUT_MS = 2 * 60 * 1000; // 2 minutos sin ping = sesión muerta

@Injectable()
export class IdleService {
  private readonly logger = new Logger(IdleService.name);

  constructor(private sessionService: SessionService) {}

  // ── Tick de ingresos idle ─────────────────────
  // Corre cada minuto. Para cada sesión activa calcula
  // cuánto dinero generaron los negocios y lo acredita.

  @Cron(CronExpression.EVERY_MINUTE)
  async tickIdleIncome() {
    const sessions = await this.sessionService.findAllActive();
    for (const session of sessions) {
      try {
        await this.sessionService.collectIdleIncome(session);
      } catch (err) {
        this.logger.error(`Idle tick falló para sesión ${session.id}`, err);
      }
    }
    if (sessions.length)
      this.logger.debug(`Idle tick: ${sessions.length} sesiones activas`);
  }

  // ── Limpieza de sesiones muertas ──────────────
  // Corre cada 5 minutos. Detecta sesiones sin heartbeat
  // y las cierra como 'abandoned' cobrando lo pendiente.

  @Cron(CronExpression.EVERY_5_MINUTES)
  async cleanAbandonedSessions() {
    const dead =
      await this.sessionService.findAbandonedCandidates(HEARTBEAT_TIMEOUT_MS);
    for (const session of dead) {
      try {
        await this.sessionService.forceClose(session, SessionStatus.ABANDONED);
        this.logger.log(`Sesión abandonada cerrada: ${session.id}`);
      } catch (err) {
        this.logger.error(`Error cerrando sesión ${session.id}`, err);
      }
    }
  }
}
