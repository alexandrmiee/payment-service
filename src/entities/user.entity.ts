import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { TransactionHistory } from './transaction-history.entity';
import { IsNumber, Min } from 'class-validator';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'decimal',
    precision: 15,
    scale: 2,
    default: 0.0,
  })
  @IsNumber()
  @Min(0)
  balance: number;

  @OneToMany(() => TransactionHistory, (transaction) => transaction.user)
  transactions: TransactionHistory[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  // Метод для проверки достаточности баланса
  hasSufficientBalance(amount: number): boolean {
    return this.balance >= amount;
  }

  // Метод для списания средств
  withdraw(amount: number): void {
    if (!this.hasSufficientBalance(amount)) {
      throw new Error('Insufficient balance');
    }
    this.balance = Number(this.balance) - amount;
  }

  // Метод для пополнения средств
  deposit(amount: number): void {
    this.balance = Number(this.balance) + amount;
  }
}