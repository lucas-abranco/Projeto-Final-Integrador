// src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';

async function bootstrap() {
  // 1. Cria a aplicação normal (HTTP) - opcional, mas bom para healthcheck
  const app = await NestFactory.create(AppModule);
  
  // 2. Conecta o Microserviço RabbitMQ
  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://user:password@localhost:5672'],
      queue: 'orders_queue', // Fila que ele vai CONSUMIR (a mesma que o ms-orders publicou)
      queueOptions: {
        durable: false,
      },
    },
  });

  // 3. Inicia tudo
  await app.startAllMicroservices();
  await app.listen(3004);
  console.log('Microserviço de Pagamentos rodando na porta 3004 e ouvindo RabbitMQ');
}
bootstrap();