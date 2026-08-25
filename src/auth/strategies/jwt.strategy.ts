import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      // Ensina o NestJS a procurar o token no cabeçalho "Authorization: Bearer <token>"
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false, // Rejeita tokens expirados automaticamente
      secretOrKey: process.env.JWT_ACCESS_SECRET || 'secret_dev', // A mesma chave usada para gerar
    });
  }

  // Se o token for válido e não estiver expirado, ele cai aqui
  async validate(payload: any) {
    // O retorno dessa função é ejetado dentro do req.user para usarmos nos Controllers e Guards
    return { sub: payload.sub };
  }
}