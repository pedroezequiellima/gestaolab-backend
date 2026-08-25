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

    return this.gerarTokens(usuario.id, ip, userAgent);
  }

  async gerarTokens(usuarioId: string, ip: string, userAgent: string) {
    const payload = { sub: usuarioId };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, { secret: process.env.JWT_ACCESS_SECRET || 'secret_dev', expiresIn: '15m' }),
      this.jwtService.signAsync(payload, { secret: process.env.JWT_REFRESH_SECRET || 'refresh_dev', expiresIn: '7d' }),
    ]);

    const tokenHash = await bcrypt.hash(refreshToken, 12);
    const expiraEm = new Date();
    expiraEm.setDate(expiraEm.getDate() + 7);

    await this.prisma.sessao.create({
      data: { usuarioId, tokenHash, ipOrigem: ip, userAgent, expiraEm },
    });

    return { accessToken, refreshToken };
  }
}