/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// session/session.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Session, SessionStatus } from './entities/session.entity';
import { StartSessionDto } from './dto/start-session.dto';
import { HeartbeatDto } from './dto/heartbeat.dto';
import { EndSessionDto } from './dto/end-session.dto';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';
import { BusinessService } from 'src/business/business.service';

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private sessionRepo: Repository<Session>,
    private userService: UserService,
    private businessService: BusinessService,
  ) {}

  // ── Start ────────────────────────────────────
  async start(
    userId: string,
    dto: StartSessionDto,
    idleRate: number,
  ): Promise<Session> {
    // crash recovery: cerrar sesión previa si quedó abierta
    const prev = await this.findActive(userId);
    if (prev) await this.forceClose(prev, SessionStatus.ABANDONED);

    const now = new Date();
    const session = this.sessionRepo.create({
      userId,
      idleIncomeRate: idleRate,
      lastIdleTickAt: now,
      lastPingAt: now,
      platform: dto.platform,
      status: SessionStatus.ACTIVE,
    });
    return this.sessionRepo.save(session);
  }

  // ── Heartbeat ────────────────────────────────
  async heartbeat(userId: string, dto: HeartbeatDto): Promise<Session> {
    const session = await this.getActiveOrFail(userId);
    session.lastPingAt = new Date();
    if (dto.activeActions) session.activeActions += dto.activeActions;
    if (dto.activeEarned) session.activeEarned += dto.activeEarned;
    return this.sessionRepo.save(session);
  }

  // ── End ──────────────────────────────────────
  async end(userId: string, dto: EndSessionDto): Promise<Session> {
    const session = await this.getActiveOrFail(userId);

    // cobrar ingresos idle pendientes del último tick
    await this.collectIdleIncome(session);

    const now = new Date();
    session.endedAt = now;
    session.status = SessionStatus.CLOSED;
    session.durationSeconds = Math.floor(
      (now.getTime() - session.startedAt.getTime()) / 1000,
    );
    session.decisionsSummary = dto.decisionsSummary ?? null;

    // acreditar ingresos activos si los hay
    if (session.activeEarned > 0) {
      await this.userService.updateWallet(userId, {
        amount: session.activeEarned,
        operation: WalletOperation.CREDIT,
        reason: 'active_income',
      });
    }

    // actualizar racha diaria
    // await this.userService.updateStreak(userId);

    return this.sessionRepo.save(session);
  }

  // ── Consultas ────────────────────────────────
  async findActive(userId: string): Promise<Session | null> {
    return this.sessionRepo.findOneBy({ userId, status: SessionStatus.ACTIVE });
  }

  async getHistory(userId: string, page = 1, limit = 20) {
    const [items, total] = await this.sessionRepo.findAndCount({
      where: { userId },
      order: { startedAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items, total, page, limit };
  }

  async getStats(userId: string) {
    const sessions = await this.sessionRepo.find({
      where: { userId, status: SessionStatus.CLOSED },
    });
    const totalSeconds = sessions.reduce((s, r) => s + r.durationSeconds, 0);
    const totalIdle = sessions.reduce((s, r) => s + Number(r.idleEarned), 0);
    const totalActive = sessions.reduce(
      (s, r) => s + Number(r.activeEarned),
      0,
    );
    const totalActions = sessions.reduce((s, r) => s + r.activeActions, 0);
    return {
      totalSessions: sessions.length,
      totalMinutes: Math.floor(totalSeconds / 60),
      totalIdleEarned: totalIdle,
      totalActiveEarned: totalActive,
      totalActions,
      avgSessionMinutes: sessions.length
        ? Math.floor(totalSeconds / sessions.length / 60)
        : 0,
    };
  }

  // ── Helpers internos ─────────────────────────
  async collectIdleIncome(session: Session): Promise<void> {
    if (!session.lastIdleTickAt || session.idleIncomeRate <= 0) return;
    const now = new Date();
    const minutes = (now.getTime() - session.lastIdleTickAt.getTime()) / 60000;
    const earned = parseFloat((minutes * session.idleIncomeRate).toFixed(2));
    if (earned <= 0) return;

    session.idleEarned += earned;
    session.lastIdleTickAt = now;

    await this.userService.updateWallet(session.userId, {
      amount: earned,
      operation: WalletOperation.CREDIT,
      reason: 'idle_income',
    });

    // Persistir el timestamp para que el próximo cobro calcule desde aquí
    await this.sessionRepo.save(session);
  }

  async forceClose(session: Session, status: SessionStatus): Promise<void> {
    await this.collectIdleIncome(session);
    session.endedAt = new Date();
    session.status = status;
    session.durationSeconds = Math.floor(
      (session.endedAt.getTime() - session.startedAt.getTime()) / 1000,
    );
    await this.sessionRepo.save(session);
  }

  private async getActiveOrFail(userId: string): Promise<Session> {
    const s = await this.findActive(userId);
    if (!s) throw new NotFoundException('No hay sesión activa');
    return s;
  }

  // Usado por IdleService (cron)
  async findAllActive(): Promise<Session[]> {
    return this.sessionRepo.findBy({ status: SessionStatus.ACTIVE });
  }

  async findAbandonedCandidates(timeoutMs: number): Promise<Session[]> {
    const cutoff = new Date(Date.now() - timeoutMs);
    return this.sessionRepo.findBy({
      status: SessionStatus.ACTIVE,
      lastPingAt: LessThan(cutoff),
    });
  }

  // Get idle rate from business module
  async getIdleRate(userId: string): Promise<number> {
    return this.businessService.getIdleRate(userId);
  }

  // Get user balance for streaming
  async getUserBalance(userId: string): Promise<{ balance: number }> {
    const user = await this.userService.findById(userId);
    return { balance: user.balance };
  }
}
