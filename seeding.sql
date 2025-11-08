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

-- Проверка данных
SELECT 'Users count: ' || COUNT(*) FROM users;
SELECT 'Transactions count: ' || COUNT(*) FROM transaction_history;