import { Controller, Post, Body, Get, Req, UseGuards } from '@nestjs/common';
import { PontoService } from './ponto.service';
import { CreatePontoDto } from './dto/create-ponto.dto';

// Importações de Segurança
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import type { Request } from 'express';

@UseGuards(AuthGuard('jwt')) // Ninguém sem token acessa este módulo
@Controller('ponto')
export class PontoController {
  constructor(private readonly pontoService: PontoService) {}

  @Post()
  registrar(@Req() req: Request, @Body() createPontoDto: CreatePontoDto) {
    // Extrai o ID do Token JWT (o .sub é onde guardamos o ID lá no AuthService)
    const usuarioId = (req.user as any).sub;
    return this.pontoService.registrar(usuarioId, createPontoDto);
  }

  @Get('meus-registros')
  listarMeusPontos(@Req() req: Request) {
    const usuarioId = (req.user as any).sub;
    return this.pontoService.listarMeusPontos(usuarioId);
  }

  @Roles('ADMIN') // Apenas o chefão pode auditar a empresa inteira
  @UseGuards(RolesGuard)
  @Get('todos')
  listarTodos() {
    return this.pontoService.listarTodos();
  }
}