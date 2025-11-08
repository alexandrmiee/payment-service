import { MigrationInterface, QueryRunner } from 'typeorm';

export class SeedInitialData1701385200001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Добавление тестового пользователя
    await queryRunner.query(`
      INSERT INTO users (id, balance) 
      VALUES (1, 1000.00)
      ON CONFLICT (id) DO UPDATE SET balance = 1000.00
    `);

    // Добавление тестовых транзакций
    await queryRunner.query(`
      INSERT INTO transaction_history (user_id, action, amount, ts) VALUES
      (1, 'DEPOSIT', 1000.00, NOW() - INTERVAL '2 days'),
      (1, 'WITHDRAWAL', 200.00, NOW() - INTERVAL '1 day'),
      (1, 'DEPOSIT', 500.00, NOW() - INTERVAL '12 hours')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Удаление тестовых данных
    await queryRunner.query(`DELETE FROM transaction_history WHERE user_id = 1`);
    await queryRunner.query(`DELETE FROM users WHERE id = 1`);
  }
}