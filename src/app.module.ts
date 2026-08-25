import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { SalasModule } from './salas/salas.module';
import { AlocacoesModule } from './alocacoes/alocacoes.module';
import { PontoModule } from './ponto/ponto.module';
import { PrismaModule } from './prisma/prisma.module';
import { UsuariosModule } from './usuarios/usuarios.module';

@Module({
  imports: [AuthModule, SalasModule, AlocacoesModule, PontoModule, PrismaModule, UsuariosModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
