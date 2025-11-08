# Payment System

Система управления балансом пользователей с транзакциями на NestJS, TypeORM и PostgreSQL.

## 🚀 Быстрый старт

### Требования
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15

### Установка и запуск

1. **Клонирование и установка зависимостей:**
```bash
git clone <repository-url>
cd payment-system
npm install
```

2. **Настройка окружения:**
```
cp .env.example .env
```

Отредактируйте .env при необходимости

3. **Запуск через Docker:**

```
# Запуск приложения и БД
docker-compose up --build

# Или в фоновом режиме
docker-compose up -d
```

### API Endpoints
Пользователи
- POST /api/users/:userId/withdraw - Списание средств

- POST /api/users/:userId/deposit - Пополнение средств

- GET /api/users/:userId/balance - Получить баланс

- GET /api/users/:userId/balance/verify - Верификация баланса

- GET /api/users/:userId/transactions - История транзакций

Транзакции
- GET /api/transactions/stats?userId=1 - Статистика транзакций

- GET /api/transactions?page=1&limit=10 - Все транзакции