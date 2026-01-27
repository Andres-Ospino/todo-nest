import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { I18nService } from 'nestjs-i18n';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
    private readonly SALT_ROUNDS = 10;

    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly i18n: I18nService,
    ) { }

    async register(registerDto: RegisterDto) {
        // Hash password with bcrypt
        const hashedPassword = await bcrypt.hash(
            registerDto.password,
            this.SALT_ROUNDS,
        );

        try {
            // Create user with hashed password
            const user = await this.usersService.create({
                email: registerDto.email,
                password: hashedPassword,
                name: registerDto.name,
            });

            // Generate tokens
            const tokens = this.generateTokens(user);

            return {
                message: await this.i18n.translate('auth.registerSuccess'),
                ...tokens,
            };
        } catch (error) {
            if (error instanceof ConflictException) {
                throw new ConflictException(
                    await this.i18n.translate('auth.emailExists'),
                );
            }
            throw error;
        }
    }

    async login(loginDto: LoginDto) {
        // Find user by email
        const user = await this.usersService.findByEmail(loginDto.email);

        if (!user) {
            throw new UnauthorizedException(
                await this.i18n.translate('auth.invalidCredentials'),
            );
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            loginDto.password,
            user.password,
        );

        if (!isPasswordValid) {
            throw new UnauthorizedException(
                await this.i18n.translate('auth.invalidCredentials'),
            );
        }

        // Check if user is active
        if (!user.isActive) {
            throw new UnauthorizedException(
                await this.i18n.translate('auth.accountInactive'),
            );
        }

        // Generate tokens
        const tokens = this.generateTokens(user);

        return {
            message: await this.i18n.translate('auth.loginSuccess'),
            ...tokens,
        };
    }

    private generateTokens(user: any) {
        const payload = {
            sub: user._id.toString(),
            email: user.email,
            name: user.name,
        };

        const accessToken = this.jwtService.sign(payload);

        return {
            access_token: accessToken,
            user: {
                id: user._id.toString(),
                email: user.email,
                name: user.name,
            },
        };
    }

    async validateUser(userId: string) {
        return this.usersService.findById(userId);
    }

    /**
     * Generate a development token without authentication
     * WARNING: Remove this in production!
     */
    async generateDevToken(): Promise<string> {
        const payload = {
            sub: 'dev-user-id',
            email: 'dev@example.com',
            name: 'Development User',
        };

        return this.jwtService.sign(payload);
    }
}
