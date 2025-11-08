export class BalanceResponseDto {
  userId: number;
  previousBalance: number;
  newBalance: number;
  withdrawnAmount: number;
  transactionId: number;
  timestamp: Date;

  constructor(
    userId: number,
    previousBalance: number,
    newBalance: number,
    withdrawnAmount: number,
    transactionId: number,
  ) {
    this.userId = userId;
    this.previousBalance = previousBalance;
    this.newBalance = newBalance;
    this.withdrawnAmount = withdrawnAmount;
    this.transactionId = transactionId;
    this.timestamp = new Date();
  }
}