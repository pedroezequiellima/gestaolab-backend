import { Controller, Post, Body, Param, Patch, UseGuards, ParseUUIDPipe } from '@nestjs/common';
import { AlocacoesService } from './alocacoes.service';
import { CreateAlocacaoDto } from './dto/create-alocacao.dto';
// Importações de Segurança
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(AuthGuard('jwt')) // Bloqueia tudo para quem não está logado
@Controller('alocacoes')
export class AlocacoesController {
  constructor(private readonly alocacoesService: AlocacoesService) {}

  @Roles('PORTEIRO', 'ADMIN') // Apenas quem gerencia as chaves pode alocar
  @UseGuards(RolesGuard)
  @Post()
  create(@Body() createAlocacaoDto: CreateAlocacaoDto) {
    return this.alocacoesService.create(createAlocacaoDto);
  }

  @Roles('PORTEIRO', 'ADMIN')
  @UseGuards(RolesGuard)
  @Patch(':id/devolucao')
  devolverChave(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.alocacoesService.devolverChave(id);
  }
}