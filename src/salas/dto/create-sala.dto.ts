import { IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateSalaDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nome!: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  bloco?: string;

  @IsOptional()
  @IsInt()
  @Min(1) // Impede que o usuário envie capacidade 0 ou negativa
  capacidade?: number;
}