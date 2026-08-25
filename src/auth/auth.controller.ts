import { Controller, Post, Body, Req, Res, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Request, Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { CreateUsuarioDto } from '../usuarios/dto/create-usuario.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService, private prisma: PrismaService) {}

  @Post('register')
  async register(@Body() dto: CreateUsuarioDto) {
    return this.authService.registrar(dto);
  }

  @Post('login')
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res() res: Response) {
    const ip = req.ip || req.socket.remoteAddress || 'IP_DESCONHECIDO';
    const userAgent = req.headers['user-agent'] || 'AGENTE_DESCONHECIDO';

    const tokens = await this.authService.login(dto, ip, userAgent);

    return res.status(200).json({ message: 'Login realizado com sucesso', tokens });
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res() res: Response) {
    const { usuarioId } = req.body; 
    if (!usuarioId) throw new UnauthorizedException('Usuário não identificado.');

    await this.prisma.sessao.updateMany({
      where: { usuarioId, valida: true },
      data: { valida: false, revogadoEm: new Date() },
    });

    return res.status(200).json({ message: 'Logout realizado.' });
  }
}