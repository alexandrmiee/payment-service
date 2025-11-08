import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { IsNumber, IsEnum, Min, IsPositive } from 'class-validator';

export enum TransactionAction {
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
}

@Entity('transaction_history')
@Index(['userId', 'ts']) // Составной индекс для оптимизации запросов
export class TransactionHistory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => User, (user) => user.transactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({
    type: 'enum',
    enum: TransactionAction,
  })
  @IsEnum(TransactionAction)
  action: TransactionAction;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
  })
  @IsNumber()
  @Min(0.01)
  @IsPositive()
  amount: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  ts: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Статический метод для создания транзакции списания
  static createWithdrawal(userId: number, amount: number): TransactionHistory {
    const transaction = new TransactionHistory();
    transaction.userId = userId;
    transaction.action = TransactionAction.WITHDRAWAL;
    transaction.amount = amount;
    transaction.ts = new Date();
    return transaction;
  }

  // Статический метод для создания транзакции пополнения
  static createDeposit(userId: number, amount: number): TransactionHistory {
    const transaction = new TransactionHistory();
    transaction.userId = userId;
    transaction.action = TransactionAction.DEPOSIT;
    transaction.amount = amount;
    transaction.ts = new Date();
    return transaction;
  }
}