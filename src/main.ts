import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(3005);
  console.log('Microserviço de Entregadores rodando na porta 3005');
}
bootstrap();