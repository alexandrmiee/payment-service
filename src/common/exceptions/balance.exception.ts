import { HttpException, HttpStatus } from '@nestjs/common';

export class InsufficientBalanceException extends HttpException {
  constructor(userId: number, currentBalance: number, requestedAmount: number) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Insufficient balance',
        error: 'INSUFFICIENT_BALANCE',
        details: {
          userId,
          currentBalance,
          requestedAmount,
          deficit: requestedAmount - currentBalance,
        },
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}

export class UserNotFoundException extends HttpException {
  constructor(userId: number) {
    super(
      {
        statusCode: HttpStatus.NOT_FOUND,
        message: 'User not found',
        error: 'USER_NOT_FOUND',
        details: { userId },
      },
      HttpStatus.NOT_FOUND,
    );
  }
}

export class InvalidAmountException extends HttpException {
  constructor(amount: number) {
    super(
      {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Invalid amount',
        error: 'INVALID_AMOUNT',
        details: { amount },
      },
      HttpStatus.BAD_REQUEST,
    );
  }
}