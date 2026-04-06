// session/dto/end-session.dto.ts
import { IsOptional, IsObject } from 'class-validator';

export class EndSessionDto {
  @IsOptional()
  @IsObject()
  decisionsSummary?: Record<string, number>;
  // { saved: 2, invested: 1, spent: 3 }
}
