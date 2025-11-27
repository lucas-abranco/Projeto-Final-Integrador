import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { RestaurantsModule } from './restaurants/restaurants.module';
import { Store } from './restaurants/entities/store.entity';
import { Product } from './restaurants/entities/product.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: '127.0.0.1', // LIÇÃO APRENDIDA: IP direto
      port: 3302,        // Porta do container deste serviço
      username: 'root',
      password: 'root',
      database: 'projeto5_restaurants',
      entities: [Store, Product],
      synchronize: true,
      logging: true,     // LIÇÃO APRENDIDA: Logs para debug
      connectTimeout: 20000,
      acquireTimeout: 20000,
    }),
    RestaurantsModule,
  ],
})
export class AppModule {}
