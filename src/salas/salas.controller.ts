import { Controller, Get, Post, Body, Param, Patch, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { SalasService } from './salas.service';
import { CreateSalaDto } from './dto/create-sala.dto';
import { StatusSala } from '@prisma/client';

// 1. Importações de Segurança Ativadas!
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';

@UseGuards(AuthGuard('jwt')) // Bloqueia TODAS as rotas desta classe para quem não tem token
@Controller('salas')
export class SalasController {
  constructor(private readonly salasService: SalasService) {}

  @Roles('PORTEIRO', 'ADMIN') // Apenas estas roles podem acessar o POST
  @UseGuards(RolesGuard)      // Ativa a verificação de Role
  @Post()
  create(@Body() createSalaDto: CreateSalaDto) {
    return this.salasService.create(createSalaDto);
  }

  // O @Get() não tem @Roles, então qualquer usuário com token válido (incluindo PROFESSOR) pode ver as salas
  @Get()
  findAll() {
    return this.salasService.findAll();
  }

  // ... (mantenha o resto do código)

  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.salasService.findOne(id);
  }

  // Rota específica para o porteiro sinalizar que um laboratório quebrou
  // @Roles('PORTEIRO', 'ADMIN')
  // @UseGuards(RolesGuard)
  @Patch(':id/status')
  alterarStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body('status') status: StatusSala,
  ) {
    return this.salasService.alterarStatus(id, status);
  }
}