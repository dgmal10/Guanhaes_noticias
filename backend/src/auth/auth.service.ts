import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { RedisService } from '../common/redis.service';
import * as argon2 from 'argon2';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly redisService: RedisService,
  ) {}

  // Autenticação inicial de login
  async login(email: string, senhaPlana: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.ativo) {
      throw new UnauthorizedException('Credenciais inválidas ou conta inativa.');
    }

    if (!user.senha) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    const senhaValida = await argon2.verify(user.senha, senhaPlana);
    if (!senhaValida) {
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    return this.generateTokens(user);
  }

  // Renovação de token de acesso com base no refresh token
  async refresh(user: any) {
    return this.generateTokens(user);
  }

  // Logout com adição do token à blacklist no Redis por 15 minutos (tempo de expiração do token)
  async logout(token: string) {
    if (token) {
      // 900 segundos = 15 minutos de TTL
      await this.redisService.set(`blacklist:${token}`, 'true', 900);
    }
    return { message: 'Logout realizado com sucesso.' };
  }

  // Auxiliar para geração do par de tokens JWT
  private generateTokens(user: any) {
    const payload = { email: user.email, sub: user.id, role: user.role };
    
    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'a_very_long_and_extremely_secure_jwt_access_token_secret_key_guanhaes_noticias',
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign({ sub: user.id }, {
      secret: process.env.JWT_REFRESH_SECRET || 'a_very_long_and_extremely_secure_jwt_refresh_token_secret_key_guanhaes_noticias',
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        role: user.role,
      },
    };
  }
}
