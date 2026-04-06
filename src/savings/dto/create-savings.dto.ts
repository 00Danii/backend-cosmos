// savings/dto/create-savings.dto.ts
import { IsNumber, Min } from 'class-validator';

export class CreateSavingsDto {
  @IsNumber()
  @Min(0.01)
  initialDeposit!: number;
}
