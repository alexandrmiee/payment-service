import { IsNumber, IsPositive, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class WithdrawBalanceDto {
  @IsNumber()
  @IsPositive()
  @Min(0.01)
  @Type(() => Number)
  amount: number;

  @IsNumber()
  @IsPositive()
  @Type(() => Number)
  userId: number;
}