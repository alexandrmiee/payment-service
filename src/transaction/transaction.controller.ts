import { Controller, Get, Query, ParseIntPipe, Logger } from '@nestjs/common';
import { TransactionService } from './transaction.service';

@Controller('transactions')
export class TransactionController {
  private readonly logger = new Logger(TransactionController.name);

  constructor(private readonly transactionService: TransactionService) {}

  @Get('stats')
  async getStats(@Query('userId', new ParseIntPipe({ optional: true })) userId?: number) {
    this.logger.log(`Received stats request for user: ${userId || 'all'}`);
    
    return await this.transactionService.getTransactionStats(userId);
  }

  @Get()
  async getAllTransactions(
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    this.logger.log(`Received all transactions request, page: ${page}, limit: ${limit}`);
    
    return await this.transactionService.getAllTransactions(page, limit);
  }
}