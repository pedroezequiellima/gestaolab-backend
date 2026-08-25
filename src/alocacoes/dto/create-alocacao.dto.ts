import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateAlocacaoDto {
  @IsUUID()
  @IsNotEmpty()
  salaId!: string;

  @IsUUID()
  @IsNotEmpty()
  professorId!: string;

  @IsDateString()
  @IsNotEmpty()
  inicio!: string;

  @IsOptional()
  @IsDateString()
  fimPrevisto?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000) // Proteção contra payloads gigantescos que travam o banco
  observacao?: string;
}