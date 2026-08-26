import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { CreateUsuarioDto } from '../usuarios/dto/create-usuario.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async registrar(dto: CreateUsuarioDto) {
    const emailNormalizado = dto.email.trim().toLowerCase();

    const usuarioExistente = await this.prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    if (usuarioExistente) {
      throw new ForbiddenException('Este e-mail já está em uso.');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const usuario = await this.prisma.usuario.create({
      data: {
        nome: dto.nome,
        email: emailNormalizado,
        passwordHash,
        foto: dto.foto,
      },
    });

    // Removemos o hash antes de retornar os dados (Regra de Segurança)
    const { passwordHash: _, ...dadosUsuario } = usuario;
    return dadosUsuario;
  }

  async login(dto: LoginDto, ip: string, userAgent: string) {
    const emailNormalizado = dto.email.trim().toLowerCase();

    const usuario = await this.prisma.usuario.findUnique({
      where: { email: emailNormalizado },
    });

    // Mensagem genérica para evitar enumeração de usuários (Regra de Segurança)
    if (!usuario || !(await bcrypt.compare(dto.password, usuario.passwordHash))) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    if (!usuario.ativo) {
      throw new ForbiddenException('Acesso negado. Conta inativa.');
    }

    return this.gerarTokens(usuario, ip, userAgent);
  }

// Mude o parâmetro de 'usuarioId: string' para 'usuario: any' (ou 'usuario: Usuario')
// Mude o parâmetro para receber o objeto completo
private async gerarTokens(usuario: any, ip: string, userAgent: string) {
  
  // O payload rico com os dados que o frontend precisa
  const payload = {
    sub: usuario.id,
    email: usuario.email,
    nome: usuario.nome,
    role: usuario.role
  };

  // Deixe o JwtModule gerenciar o secret principal para evitar crash de 'undefined'
  const accessToken = await this.jwtService.signAsync(payload, {
    expiresIn: '15m',
  });

  // Se precisar de um secret diferente pro refresh, usamos um fallback de segurança
  const refreshToken = await this.jwtService.signAsync(payload, {
    expiresIn: '7d',
    secret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_temporario',
  });

  // Mantenha a sua lógica de salvar a sessão no Prisma aqui, usando usuario.id...

  // Retornamos FLAT (plano). O Controller cuida de colocar dentro de "tokens" se quiser.
  return {
    accessToken,
    refreshToken,
  };
  };
}

