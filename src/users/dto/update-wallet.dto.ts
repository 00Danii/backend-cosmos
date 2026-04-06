// user/dto/update-wallet.dto.ts
import { IsNumber, IsEnum, IsPositive, IsString } from 'class-validator';

export enum WalletOperation {
  CREDIT = 'credit', // ingreso
  DEBIT = 'debit', // gasto
  SAVE = 'save', // mover a ahorro
  INVEST = 'invest', // mover a inversión
}

export class UpdateWalletDto {
  @IsNumber()
  @IsPositive()
  amount!: number;

  @IsEnum(WalletOperation)
  operation!: WalletOperation;

  @IsString()
  reason!: string; // 'salary', 'business_income', 'purchase', etc.
}
