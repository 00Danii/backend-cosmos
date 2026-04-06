// session/dto/heartbeat.dto.ts
// El cliente puede enviar métricas de la sesión en curso
import { IsOptional, IsNumber, IsPositive } from 'class-validator';

export class HeartbeatDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  activeActions?: number; // taps desde el último heartbeat

  @IsOptional()
  @IsNumber()
  activeEarned?: number; // ingresos activos desde el último heartbeat
}
