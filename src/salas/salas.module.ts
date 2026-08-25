import { Module } from '@nestjs/common';
import { SalasService } from './salas.service';
import { SalasController } from './salas.controller';
import { PrismaModule } from '../prisma/prisma.module'; // Importando o módulo do Prisma

@Module({
  imports: [PrismaModule], // Adicionando aqui
  controllers: [SalasController],
  providers: [SalasService],
})
export class SalasModule {}