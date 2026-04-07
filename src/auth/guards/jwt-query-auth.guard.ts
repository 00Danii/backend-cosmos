/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';

@Injectable()
export class JwtQueryAuthGuard extends AuthGuard('jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromUrlQueryParameter('accessToken'),
      ignoreExpiration: false,
    });
  }

  handleRequest(err, user, info) {
    if (err || !user) {
      throw err || new Error('Token inválido o expirado');
    }
    return user;
  }

  getRequest(context: ExecutionContext) {
    const ctx = context.switchToHttp().getRequest();
    return ctx.request;
  }
}
