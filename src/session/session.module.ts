// session/session.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Session } from './entities/session.entity';
import { SessionService } from './session.service';
import { IdleService } from './idle.service';
import { SessionController } from './session.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Session]),
    ScheduleModule.forRoot(), // habilita los @Cron en IdleService
    UserModule,
  ],
  controllers: [SessionController],
  providers: [SessionService, IdleService],
  exports: [SessionService],
})
export class SessionModule {}

/* ── Nota sobre ScheduleModule ──────────────────────
   Si ya tienes ScheduleModule.forRoot() en AppModule,
   elimínalo de aquí para evitar registrarlo dos veces.
   ─────────────────────────────────────────────── */

/* ── Integración futura con BusinessModule ──────────
   Cuando BusinessModule esté listo, inyecta BusinessService
   en SessionService para calcular el idleRate real:

   const idleRate = await this.businessService.getIdleRate(userId);
   en lugar del TEMP_IDLE_RATE del controller.
   ─────────────────────────────────────────────── */
