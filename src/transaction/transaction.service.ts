import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionHistory } from '../entities/transaction-history.entity';

@Injectable()
export class TransactionService {
  private readonly logger = new Logger(TransactionService.name);

  constructor(
    @InjectRepository(TransactionHistory)
    private readonly transactionRepository: Repository<TransactionHistory>,
  ) {}

  /**
   * Получение статистики по транзакциям
   */
  async getTransactionStats(userId?: number) {
    this.logger.log(`Getting transaction stats for user: ${userId || 'all'}`);

    let query = this.transactionRepository
      .createQueryBuilder('transaction')
      .select('transaction.action', 'action')
      .addSelect('COUNT(transaction.id)', 'count')
      .addSelect('SUM(transaction.amount)', 'totalAmount')
      .groupBy('transaction.action');

    if (userId) {
      query = query.where('transaction.userId = :userId', { userId });
    }

    const stats = await query.getRawMany();

    return {
      userId,
      stats: stats.map(stat => ({
        action: stat.action,
        count: parseInt(stat.count),
        totalAmount: parseFloat(stat.totalAmount),
      })),
    };
  }

  /**
   * Получение всех транзакций с пагинацией
   */
  async getAllTransactions(page: number = 1, limit: number = 10) {
    const [transactions, total] = await this.transactionRepository.findAndCount({
      relations: ['user'],
      order: { ts: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      transactions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }
}