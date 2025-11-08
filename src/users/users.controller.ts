import {
  Controller,
  Post,
  Body,
  Param,
  Get,
  Query,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { WithdrawBalanceDto } from '../common/dto/withdraw-balance.dto';
import { BalanceResponseDto } from '../common/dto/balance-response.dto';

@Controller('users')
export class UsersController {
  private readonly logger = new Logger(UsersController.name);

  constructor(private readonly usersService: UsersService) {}

  @Post(':userId/withdraw')
  @HttpCode(HttpStatus.OK)
  async withdrawBalance(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() withdrawDto: WithdrawBalanceDto,
  ): Promise<BalanceResponseDto> {
    this.logger.log(`Received withdrawal request for user ${userId}, amount: ${withdrawDto.amount}`);
    
    // Устанавливаем userId из параметра пути
    withdrawDto.userId = userId;
    
    return await this.usersService.withdrawBalance(withdrawDto);
  }

  @Post(':userId/deposit')
  @HttpCode(HttpStatus.OK)
  async depositBalance(
    @Param('userId', ParseIntPipe) userId: number,
    @Body('amount') amount: number,
  ): Promise<BalanceResponseDto> {
    this.logger.log(`Received deposit request for user ${userId}, amount: ${amount}`);
    
    return await this.usersService.depositBalance(userId, amount);
  }

  @Get(':userId/balance')
  async getBalance(
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<{ balance: number }> {
    this.logger.log(`Received balance request for user ${userId}`);
    
    const balance = await this.usersService.getUserBalance(userId);
    
    return { balance };
  }

  @Get(':userId/balance/verify')
  async verifyBalance(
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    this.logger.log(`Received balance verification request for user ${userId}`);
    
    return await this.usersService.verifyBalance(userId);
  }

  @Get(':userId/transactions')
  async getTransactionHistory(
    @Param('userId', ParseIntPipe) userId: number,
    @Query('page', new ParseIntPipe({ optional: true })) page: number = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit: number = 10,
  ) {
    this.logger.log(`Received transaction history request for user ${userId}, page: ${page}, limit: ${limit}`);
    
    return await this.usersService.getUserTransactionHistory(userId, page, limit);
  }

  @Get(':userId/balance/history')
  async getBalanceFromHistory(
    @Param('userId', ParseIntPipe) userId: number,
  ): Promise<{ balance: number }> {
    this.logger.log(`Received balance from history request for user ${userId}`);
    
    const balance = await this.usersService.calculateBalanceFromHistory(userId);
    
    return { balance };
  }
}