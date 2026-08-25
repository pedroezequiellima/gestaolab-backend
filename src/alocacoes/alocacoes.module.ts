import { Module } from '@nestjs/common';
import { AlocacoesService } from './alocacoes.service';
import { AlocacoesController } from './alocacoes.controller';
import { PrismaModule } from '../prisma/prisma.module'; // <-- IMPORTANTE

@Module({
  imports: [PrismaModule], // <-- ADICIONE AQUI
  controllers: [AlocacoesController],
  providers: [AlocacoesService],
})
export class AlocacoesModule {}