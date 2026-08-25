import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log('Conexão com o banco de dados (MySQL) estabelecida com sucesso.');
    } catch (error) {
      this.logger.error('Falha crítica ao conectar com o banco de dados', error);
      throw error;
    }
  }
}