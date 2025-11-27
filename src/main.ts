// ms-restaurants/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // Porta 3002
  await app.listen(3002);
  console.log('Microserviço de Restaurantes rodando na porta 3002');
}
bootstrap();