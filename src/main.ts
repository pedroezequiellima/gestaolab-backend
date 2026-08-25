import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet'; // 

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 2. Ativação do Helmet para segurança de cabeçalhos HTTP
  app.use(helmet());

  // 3. Configuração de CORS (Essencial para o Frontend em Next.js)
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3001', 
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 4. Validador Global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  
  console.log(`🚀 API do GestãoLab rodando com segurança na porta ${port}`);
}
bootstrap();