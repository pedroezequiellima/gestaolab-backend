import { PartialType } from '@nestjs/mapped-types';
import { CreateAlocacaoDto } from './create-alocacao.dto'; // <-- Sem a pasta /dto pois já estão na mesma pasta

export class UpdateAlocacaoDto extends PartialType(CreateAlocacaoDto) {}