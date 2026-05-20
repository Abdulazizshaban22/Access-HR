import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_PUBLIC_KEY?.replace(/\\n/g,'\n') || 'dev-secret', // replace with JWKS in prod
      algorithms: ['RS256','HS256']
    });
  }
  async validate(payload: any) {
    return { sub: payload.sub, email: payload.email, roles: payload.roles || [] };
  }
}
