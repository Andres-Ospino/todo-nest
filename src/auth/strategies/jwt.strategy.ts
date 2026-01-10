import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        private readonly configService: ConfigService,
        private readonly authService: AuthService,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'default-secret-change-in-production',
        });
    }

    async validate(payload: any) {
        // payload contains: { sub, email, name, iat, exp }
        try {
            // Optionally validate user still exists
            const user = await this.authService.validateUser(payload.sub);

            return {
                userId: payload.sub,
                email: payload.email,
                name: payload.name,
            };
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}
