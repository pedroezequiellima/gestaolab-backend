import { IsEnum, IsNotEmpty } from 'class-validator';
import { TipoPonto } from '@prisma/client';

export class CreatePontoDto { // Certifique-se de que o nome é exatamente este
  @IsEnum(TipoPonto)
  @IsNotEmpty()
  tipo!: TipoPonto;
}