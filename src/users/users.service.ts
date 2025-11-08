import {
  Injectable,
  Logger,
  Inject,
  forwardRef,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { TransactionHistory, TransactionAction } from '../entities/transaction-history.entity';
import { WithdrawBalanceDto } from '../common/dto/withdraw-balance.dto';
import { BalanceResponseDto } from '../common/dto/balance-response.dto';
import {
  InsufficientBalanceException,
  UserNotFoundException,
  InvalidAmountException,
} from '../common/exceptions/balance.exception';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    
    @InjectRepository(TransactionHistory)
    private readonly transactionRepository: Repository<TransactionHistory>,
    
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Списание средств с баланса пользователя
   */
  async withdrawBalance(withdrawDto: WithdrawBalanceDto): Promise<BalanceResponseDto> {
    const { userId, amount } = withdrawDto;

    this.logger.log(`Starting withdrawal process for user ${userId}, amount: ${amount}`);

    // Валидация суммы
    if (amount <= 0) {
      throw new InvalidAmountException(amount);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      this.logger.debug(`Transaction started for user ${userId}`);

      // Блокируем запись пользователя для предотвращения race condition
      const user = await queryRunner.manager
        .getRepository(User)
        .createQueryBuilder('user')
        .setLock('pessimistic_write')
        .where('user.id = :userId', { userId })
        .getOne();

      if (!user) {
        throw new UserNotFoundException(userId);
      }

      this.logger.debug(`User found: ${user.id}, current balance: ${user.balance}`);

      // Проверяем достаточность баланса
      if (!user.hasSufficientBalance(amount)) {
        throw new InsufficientBalanceException(
          userId,
          Number(user.balance),
          amount,
        );
      }

      const previousBalance = Number(user.balance);

      // Списание средств
      user.withdraw(amount);
      await queryRunner.manager.save(user);

      this.logger.debug(`Balance updated: ${previousBalance} -> ${user.balance}`);

      // Создаем запись в истории транзакций
      const transaction = TransactionHistory.createWithdrawal(userId, amount);
      const savedTransaction = await queryRunner.manager.save(transaction);

      this.logger.debug(`Transaction recorded: ${savedTransaction.id}`);

      // Подтверждаем транзакцию
      await queryRunner.commitTransaction();

      this.logger.log(
        `Withdrawal successful: User ${userId}, amount: ${amount}, transaction: ${savedTransaction.id}`,
      );

      return new BalanceResponseDto(
        userId,
        previousBalance,
        Number(user.balance),
        amount,
        savedTransaction.id,
      );

    } catch (error) {
      // Откатываем транзакцию в случае ошибки
      await queryRunner.rollbackTransaction();
      
      this.logger.error(
        `Withdrawal failed for user ${userId}, amount: ${amount}. Error: ${error.message}`,
        error.stack,
      );

      // Пробрасываем кастомные исключения дальше
      if (
        error instanceof InsufficientBalanceException ||
        error instanceof UserNotFoundException ||
        error instanceof InvalidAmountException
      ) {
        throw error;
      }

      // Для других ошибок бросаем общее исключение
      throw new BadRequestException(
        `Withdrawal failed: ${error.message}`,
      );
    } finally {
      // Всегда отпускаем query runner
      await queryRunner.release();
      this.logger.debug(`Query runner released for user ${userId}`);
    }
  }

  /**
   * Получение текущего баланса пользователя
   */
  async getUserBalance(userId: number): Promise<number> {
    this.logger.debug(`Getting balance for user ${userId}`);
    
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new UserNotFoundException(userId);
    }

    return Number(user.balance);
  }

  /**
   * Получение баланса на основе истории транзакций (для верификации)
   */
  async calculateBalanceFromHistory(userId: number): Promise<number> {
    this.logger.debug(`Calculating balance from history for user ${userId}`);
    
    const transactions = await this.transactionRepository.find({
      where: { userId },
      order: { ts: 'ASC' },
    });

    let balance = 0;
    
    for (const transaction of transactions) {
      if (transaction.action === TransactionAction.DEPOSIT) {
        balance += Number(transaction.amount);
      } else if (transaction.action === TransactionAction.WITHDRAWAL) {
        balance -= Number(transaction.amount);
      }
    }

    this.logger.debug(`Calculated balance from history: ${balance} for user ${userId}`);
    
    return balance;
  }

  /**
   * Верификация баланса - сравнение поля balance с расчетом из истории
   */
  async verifyBalance(userId: number): Promise<{ 
    currentBalance: number; 
    calculatedBalance: number; 
    isConsistent: boolean;
  }> {
    const [currentBalance, calculatedBalance] = await Promise.all([
      this.getUserBalance(userId),
      this.calculateBalanceFromHistory(userId),
    ]);

    const isConsistent = Math.abs(currentBalance - calculatedBalance) < 0.01; // Учитываем погрешность decimal

    this.logger.log(
      `Balance verification for user ${userId}: current=${currentBalance}, calculated=${calculatedBalance}, consistent=${isConsistent}`,
    );

    return {
      currentBalance,
      calculatedBalance,
      isConsistent,
    };
  }

  /**
   * Получение истории транзакций пользователя
   */
  async getUserTransactionHistory(
    userId: number,
    page: number = 1,
    limit: number = 10,
  ) {
    const [transactions, total] = await this.transactionRepository.findAndCount({
      where: { userId },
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

  /**
   * Пополнение баланса (для тестирования)
   */
  async depositBalance(userId: number, amount: number): Promise<BalanceResponseDto> {
    this.logger.log(`Starting deposit process for user ${userId}, amount: ${amount}`);

    if (amount <= 0) {
      throw new InvalidAmountException(amount);
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const user = await queryRunner.manager
        .getRepository(User)
        .createQueryBuilder('user')
        .setLock('pessimistic_write')
        .where('user.id = :userId', { userId })
        .getOne();

      if (!user) {
        throw new UserNotFoundException(userId);
      }

      const previousBalance = Number(user.balance);
      
      // Пополнение средств
      user.deposit(amount);
      await queryRunner.manager.save(user);

      // Создаем запись в истории транзакций
      const transaction = TransactionHistory.createDeposit(userId, amount);
      const savedTransaction = await queryRunner.manager.save(transaction);

      await queryRunner.commitTransaction();

      this.logger.log(
        `Deposit successful: User ${userId}, amount: ${amount}, transaction: ${savedTransaction.id}`,
      );

      return new BalanceResponseDto(
        userId,
        previousBalance,
        Number(user.balance),
        amount,
        savedTransaction.id,
      );

    } catch (error) {
      await queryRunner.rollbackTransaction();
      
      this.logger.error(
        `Deposit failed for user ${userId}, amount: ${amount}. Error: ${error.message}`,
      );

      if (
        error instanceof UserNotFoundException ||
        error instanceof InvalidAmountException
      ) {
        throw error;
      }

      throw new BadRequestException(`Deposit failed: ${error.message}`);
    } finally {
      await queryRunner.release();
    }
  }
}