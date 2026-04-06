// savings/dto/withdraw.dto.ts
import { IsNumber, Min } from 'class-validator';

export class WithdrawDto {
  @IsNumber()
  @Min(0.01)
  amount!: number;
}
