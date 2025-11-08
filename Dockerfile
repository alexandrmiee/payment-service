# Multi-stage build
FROM node:18-alpine AS development

WORKDIR /app

# Копируем package files
COPY package*.json ./
COPY tsconfig.json ./
COPY nest-cli.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем исходный код
COPY . .

# Устанавливаем NestJS CLI глобально для hot reload
RUN npm install -g @nestjs/cli

EXPOSE 3000

CMD ["npm", "run", "start:dev"]