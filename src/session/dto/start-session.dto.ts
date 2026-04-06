// session/dto/start-session.dto.ts
import { IsString, IsOptional } from 'class-validator';

export class StartSessionDto {
  @IsOptional()
  @IsString()
  platform?: string; // 'ios' | 'android' | 'web'
}
