import { Injectable } from '@nestjs/common';
import { CreatePontoDto } from './dto/create-ponto.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PontoService {
  constructor(private prisma: PrismaService) {}

  async registrar(usuarioId: string, createPontoDto: CreatePontoDto) {
    return this.prisma.registroPonto.create({
      data: {
        usuarioId,
        tipo: createPontoDto.tipo,
      },
    });
  }

  async listarMeusPontos(usuarioId: string) {
    return this.prisma.registroPonto.findMany({
      where: { usuarioId },
      orderBy: { timestamp: 'desc' }, // CORREÇÃO AQUI: mudado de dataHora para criadoEm
    });
  }

  async listarTodos() {
    return this.prisma.registroPonto.findMany({
      include: {
        usuario: { select: { nome: true, email: true } },
      },
      orderBy: { timestamp: 'desc' }, // CORREÇÃO AQUI: mudado de dataHora para criadoEm
    });
  }
}