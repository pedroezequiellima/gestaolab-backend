import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { CreateAlocacaoDto } from './dto/create-alocacao.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlocacoesService {
  constructor(private prisma: PrismaService) {}

  async create(createAlocacaoDto: CreateAlocacaoDto) {
    const { salaId, professorId, inicio, fimPrevisto, observacao } = createAlocacaoDto;
    const dataInicio = new Date(inicio);
    const dataFim = fimPrevisto ? new Date(fimPrevisto) : null;

    // 1. Validação Lógica de Tempo
    if (dataFim && dataInicio >= dataFim) {
      throw new BadRequestException('A data de início deve ser obrigatoriamente anterior ao fim previsto.');
    }

    // 2. Validação do Professor (Integridade e Segurança)
    const professor = await this.prisma.usuario.findUnique({ where: { id: professorId } });
    
    if (!professor) {
      throw new NotFoundException('Professor não encontrado.');
    }
    if (!professor.ativo) {
      throw new BadRequestException('Não é possível alocar uma sala para um usuário inativo.');
    }
    if (professor.role !== 'PROFESSOR') {
      throw new BadRequestException('O usuário selecionado não possui o cargo de PROFESSOR.');
    }

    // 3. Validação da Sala
    const sala = await this.prisma.sala.findUnique({ where: { id: salaId } });
    
    if (!sala) {
      throw new NotFoundException('Sala não encontrada.');
    }
    if (sala.status === 'MANUTENCAO') {
      throw new BadRequestException('Esta sala está em manutenção e não pode ser utilizada.');
    }

    // 4. Lógica Anti-Choque (Evita duas pessoas com a mesma chave)
    // Busca se já existe uma alocação para esta sala que ainda NÃO foi devolvida
    const alocacaoAtiva = await this.prisma.alocacao.findFirst({
      where: {
        salaId: salaId,
        devolucao: null, // A chave ainda está com alguém
      },
    });

    if (alocacaoAtiva) {
      throw new ConflictException('Esta sala já possui uma alocação em andamento (chave não devolvida).');
    }

    // 5. TRANSAÇÃO SEGURA: Cria a alocação e ocupa a sala na mesma batida!
    return this.prisma.$transaction(async (tx) => {
      const novaAlocacao = await tx.alocacao.create({
        data: {
          salaId,
          professorId,
          inicio: dataInicio,
          fimPrevisto: dataFim,
          observacao,
        },
      });

      // Atualiza a sala, cortando o risco de ficar dessincronizada
      await tx.sala.update({
        where: { id: salaId },
        data: { status: 'OCUPADA' },
      });

      return novaAlocacao;
    });
  }

  // Novo método: Devolver a chave e liberar a sala!
  async devolverChave(id: string) {
    const alocacao = await this.prisma.alocacao.findUnique({ where: { id } });
    
    if (!alocacao) throw new NotFoundException('Alocação não encontrada.');
    if (alocacao.devolucao) throw new BadRequestException('A chave desta alocação já foi devolvida.');

    return this.prisma.$transaction(async (tx) => {
      // Registra a hora exata da devolução
      const alocacaoAtualizada = await tx.alocacao.update({
        where: { id },
        data: { devolucao: new Date() },
      });

      // Libera a sala no sistema
      await tx.sala.update({
        where: { id: alocacao.salaId },
        data: { status: 'LIVRE' },
      });

      return alocacaoAtualizada;
    });
  }
}