import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PaymentsModule } from './payments/payments.module';
import { Payment } from './payments/entities/payment.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '127.0.0.1',
      port: 3304,
      username: 'root',
      password: 'root',
      database: 'projeto5_payments',
      entities: [Payment],
      synchronize: true,
      logging: true,
      connectTimeout: 20000,
    }),
    PaymentsModule,
  ],
})
export class AppModule {}