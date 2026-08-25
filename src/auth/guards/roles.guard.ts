import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector, private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true; // Rota pública
    }

    const { user } = context.switchToHttp().getRequest();
    
    // Vai no banco confirmar se a conta não foi desativada ou teve o cargo rebaixado
    const usuarioBanco = await this.prisma.usuario.findUnique({
      where: { id: user.sub },
      select: { role: true, ativo: true }
    });

    if (!usuarioBanco || !usuarioBanco.ativo) {
      throw new ForbiddenException('Acesso negado ou conta inativa.');
    }

    if (!requiredRoles.includes(usuarioBanco.role)) {
      throw new ForbiddenException('Privilégios insuficientes.');
    }

    return true;
  }
}