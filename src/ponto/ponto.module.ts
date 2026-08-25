import { Module } from '@nestjs/common';
import { PontoService } from './ponto.service';
import { PontoController } from './ponto.controller';
import { PrismaModule } from '../prisma/prisma.module'; // <-- Importação do Prisma

@Module({
  imports: [PrismaModule], // <-- Adicione aqui
  controllers: [PontoController],
  providers: [PontoService],
})
export class PontoModule {}