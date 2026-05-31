import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';
import { RedisService } from '../../common/redis.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly usersService: UsersService,
    private readonly redisService: RedisService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET || 'a_very_long_and_extremely_secure_jwt_access_token_secret_key_guanhaes_noticias',
      passReqToCallback: true,
    });
  }

  async validate(req: any, payload: any) {
    // Extrai o token para verificar se está na blacklist (logout)
    const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (token) {
      const isBlacklisted = await this.redisService.get(`blacklist:${token}`);
      if (isBlacklisted) {
        throw new UnauthorizedException('Este token foi invalidado por logout.');
      }
    }

    const user = await this.usersService.findOne(payload.sub);
    if (!user || !user.ativo) {
      throw new UnauthorizedException('Usuário inativo ou não cadastrado.');
    }
    return user;
  }
}
