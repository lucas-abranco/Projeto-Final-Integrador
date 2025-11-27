// api-gateway/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  // ADICIONADO: { bodyParser: false }
  // Isso impede que o Gateway "leia" o JSON antes de encaminhar, 
  // permitindo que o Proxy faça o trabalho dele corretamente.
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  await app.listen(3000);
  console.log('API Gateway rodando na porta 3000');
}
bootstrap();
