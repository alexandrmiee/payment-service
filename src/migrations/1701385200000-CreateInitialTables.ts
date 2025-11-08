import { MigrationInterface, QueryRunner, Table, TableIndex } from 'typeorm';

export class CreateInitialTables1701385200000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Создание таблицы users
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'balance',
            type: 'decimal',
            precision: 15,
            scale: 2,
            default: 0.0,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Создание таблицы transaction_history
    await queryRunner.createTable(
      new Table({
        name: 'transaction_history',
        columns: [
          {
            name: 'id',
            type: 'serial',
            isPrimary: true,
          },
          {
            name: 'user_id',
            type: 'int',
          },
          {
            name: 'action',
            type: 'enum',
            enum: ['DEPOSIT', 'WITHDRAWAL'],
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 15,
            scale: 2,
          },
          {
            name: 'ts',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
        foreignKeys: [
          {
            columnNames: ['user_id'],
            referencedTableName: 'users',
            referencedColumnNames: ['id'],
            onDelete: 'CASCADE',
          },
        ],
      }),
      true,
    );

    // Создание индексов для оптимизации
    await queryRunner.createIndex(
      'transaction_history',
      new TableIndex({
        name: 'IDX_TRANSACTION_HISTORY_USER_ID',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'transaction_history',
      new TableIndex({
        name: 'IDX_TRANSACTION_HISTORY_TS',
        columnNames: ['ts'],
      }),
    );

    await queryRunner.createIndex(
      'transaction_history',
      new TableIndex({
        name: 'IDX_TRANSACTION_HISTORY_USER_TS',
        columnNames: ['user_id', 'ts'],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Удаление индексов
    await queryRunner.dropIndex(
      'transaction_history',
      'IDX_TRANSACTION_HISTORY_USER_TS',
    );
    await queryRunner.dropIndex(
      'transaction_history',
      'IDX_TRANSACTION_HISTORY_TS',
    );
    await queryRunner.dropIndex(
      'transaction_history',
      'IDX_TRANSACTION_HISTORY_USER_ID',
    );

    // Удаление таблиц
    await queryRunner.dropTable('transaction_history');
    await queryRunner.dropTable('users');
  }
}