-- Создание таблицы users если не существует
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    balance DECIMAL(15,2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Создание таблицы transaction_history если не существует
CREATE TABLE IF NOT EXISTS transaction_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    action VARCHAR(50) NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Очистка существующих данных (опционально)
TRUNCATE TABLE transaction_history CASCADE;
TRUNCATE TABLE users CASCADE;

-- Добавление тестового пользователя
INSERT INTO users (id, balance) VALUES (1, 1000.00);

-- Добавление тестовых транзакций
INSERT INTO transaction_history (user_id, action, amount, ts) VALUES
(1, 'DEPOSIT', 1000.00, NOW() - INTERVAL '2 days'),
(1, 'WITHDRAWAL', 200.00, NOW() - INTERVAL '1 day'),
(1, 'DEPOSIT', 500.00, NOW() - INTERVAL '12 hours');

-- Создание индексов для оптимизации
CREATE INDEX IF NOT EXISTS idx_transaction_history_user_id ON transaction_history(user_id);
CREATE INDEX IF NOT EXISTS idx_transaction_history_ts ON transaction_history(ts);