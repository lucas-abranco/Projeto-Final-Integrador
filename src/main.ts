import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // OBRIGATÓRIO: Porta 3001, pois o Gateway (3000) manda pra cá
  await app.listen(3001);
  console.log('Microserviço de Usuários rodando na porta 3001');
}
bootstrap();