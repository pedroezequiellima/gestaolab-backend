import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { CreateSalaDto } from './dto/create-sala.dto';
import { PrismaService } from '../prisma/prisma.service';
import { StatusSala } from '@prisma/client';

@Injectable()
export class SalasService {
  constructor(private prisma: PrismaService) {}

  async create(createSalaDto: CreateSalaDto) {
    // 1. Verifica se já existe uma sala com o mesmo nome (ex: "Lab 01")
    const salaExistente = await this.prisma.sala.findUnique({
      where: { nome: createSalaDto.nome },
    });

    if (salaExistente) {
      throw new ConflictException('Já existe uma sala cadastrada com este nome.');
    }

    // 2. Cria a sala. O Prisma automaticamente define o status como LIVRE
    const sala = await this.prisma.sala.create({
      data: {
        nome: createSalaDto.nome,
        bloco: createSalaDto.bloco,
        capacidade: createSalaDto.capacidade,
      },
    });

    return sala;
  }

  async findAll() {
    // Retorna todas as salas, ordenadas pelo nome
    return this.prisma.sala.findMany({
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: string) {
    const sala = await this.prisma.sala.findUnique({
      where: { id },
    });

    if (!sala) {
      throw new NotFoundException('Sala não encontrada.');
    }

    return sala;
  }

  // Método específico para mudar o status (ex: de LIVRE para MANUTENCAO)
  async alterarStatus(id: string, status: StatusSala) {
    await this.findOne(id); // Garante que a sala existe antes de atualizar

    return this.prisma.sala.update({
      where: { id },
      data: { status },
    });
  }
} 