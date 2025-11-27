import { Module, NestModule, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '127.0.0.1', // IMPORTANTE: Não use 'localhost'
      port: 3301, // Porta do Docker
      username: 'root',
      password: 'root',
      database: 'projeto5_users', // Nome exato que está no HeidiSQL
      entities: [User],
      synchronize: true, // Cria as tabelas automaticamente
      logging: true, // Mostra o SQL no terminal
      // Adicione estas opções para evitar travamentos de conexão:
      connectTimeout: 20000,
      acquireTimeout: 20000,
    }),
    UsersModule,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply((req, res, next) => {
        console.log(`[MS-USERS RECEBEU] ${req.method} ${req.url}`);
        next();
      })
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
