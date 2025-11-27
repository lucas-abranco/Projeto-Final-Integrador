import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { DriversModule } from './drivers/drivers.module';
import { Driver } from './drivers/driver.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '127.0.0.1',
      port: 3305,
      username: 'root',
      password: 'root',
      database: 'projeto5_drivers',
      entities: [Driver],
      synchronize: true,
      logging: true,
      connectTimeout: 20000,
    }),
    DriversModule,
  ],
})
export class AppModule {}
