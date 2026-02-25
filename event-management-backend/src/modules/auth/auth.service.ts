import {
    Injectable,
    UnauthorizedException,
    ConflictException,
    BadRequestException,
    OnModuleInit,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

import { User } from '../../database/entities/user.entity';
import { Role } from '../../database/entities/role.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

export interface TokenPayload {
    sub: string;
    email: string;
    roles: string[];
}

export interface AuthTokens {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }

    async onModuleInit() {
        await this.seedRoles();
    }

    private async seedRoles() {
        const roles = ['attendee', 'organizer', 'vendor', 'admin'];
        for (const roleName of roles) {
            const exists = await this.roleRepository.findOne({ where: { name: roleName } });
            if (!exists) {
                const role = this.roleRepository.create({
                    name: roleName,
                    description: `${roleName.charAt(0).toUpperCase() + roleName.slice(1)} role`,
                });
                await this.roleRepository.save(role);
            }
        }
    }

    async register(registerDto: RegisterDto): Promise<{ user: Partial<User>; tokens: AuthTokens }> {
        const { email, password, firstName, lastName, phone, role } = registerDto;

        // Check if user already exists
        const existingUser = await this.userRepository.findOne({ where: { email } });
        if (existingUser) {
            throw new ConflictException('User with this email already exists');
        }

        // Hash password
        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(password, salt);

        // Find role (default to 'attendee')
        const userRole = await this.roleRepository.findOne({
            where: { name: role || 'attendee' },
        });

        if (!userRole) {
            throw new BadRequestException('Invalid role specified');
        }

        // Create user
        const user = this.userRepository.create({
            id: uuidv4(),
            email,
            passwordHash,
            firstName,
            lastName,
            phone,
            roles: [userRole],
        });

        await this.userRepository.save(user);

        // Generate tokens
        const tokens = await this.generateTokens(user);

        // Update refresh token hash
        const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await this.userRepository.update(user.id, { refreshTokenHash });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                roles: user.roles,
            },
            tokens,
        };
    }

    async login(loginDto: LoginDto): Promise<{ user: Partial<User>; tokens: AuthTokens }> {
        const { email, password } = loginDto;

        // Find user with roles
        const user = await this.userRepository.findOne({
            where: { email },
            relations: ['roles'],
        });

        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }

        if (!user.isActive) {
            throw new UnauthorizedException('Account is deactivated');
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        // Generate tokens
        const tokens = await this.generateTokens(user);

        // Update refresh token hash and last login
        const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
        await this.userRepository.update(user.id, {
            refreshTokenHash,
            lastLoginAt: new Date(),
        });

        return {
            user: {
                id: user.id,
                email: user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                roles: user.roles,
            },
            tokens,
        };
    }

    async refreshTokens(refreshToken: string): Promise<AuthTokens> {
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
            });

            const user = await this.userRepository.findOne({
                where: { id: payload.sub },
                relations: ['roles'],
            });

            if (!user || !user.refreshTokenHash) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const isRefreshTokenValid = await bcrypt.compare(refreshToken, user.refreshTokenHash);
            if (!isRefreshTokenValid) {
                throw new UnauthorizedException('Invalid refresh token');
            }

            const tokens = await this.generateTokens(user);

            // Update refresh token hash
            const newRefreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
            await this.userRepository.update(user.id, { refreshTokenHash: newRefreshTokenHash });

            return tokens;
        } catch {
            throw new UnauthorizedException('Invalid refresh token');
        }
    }

    async logout(userId: string): Promise<void> {
        await this.userRepository.update(userId, { refreshTokenHash: null });
    }

    async forgotPassword(email: string): Promise<void> {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            // We don't want to reveal if a user exists or not
            return;
        }

        const resetToken = uuidv4();
        const resetPasswordExpires = new Date();
        resetPasswordExpires.setHours(resetPasswordExpires.getHours() + 1); // 1 hour expiry

        await this.userRepository.update(user.id, {
            resetPasswordToken: resetToken,
            resetPasswordExpires,
        });

        // In a real production app, we would send an email here using nodemailer
    }

    async resetPassword(token: string, newPassword: string): Promise<void> {
        const user = await this.userRepository.findOne({
            where: { resetPasswordToken: token },
        });

        if (!user || !user.resetPasswordExpires || user.resetPasswordExpires < new Date()) {
            throw new BadRequestException('Invalid or expired reset token');
        }

        const salt = await bcrypt.genSalt(12);
        const passwordHash = await bcrypt.hash(newPassword, salt);

        await this.userRepository.update(user.id, {
            passwordHash,
            resetPasswordToken: null,
            resetPasswordExpires: null,
        });
    }

    async validateUser(payload: TokenPayload): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id: payload.sub },
            relations: ['roles'],
        });

        if (!user || !user.isActive) {
            throw new UnauthorizedException();
        }

        return user;
    }

    async getCurrentUser(userId: string): Promise<Partial<User>> {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['roles'],
        });

        if (!user) {
            throw new UnauthorizedException('User not found');
        }

        return {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            phone: user.phone,
            avatarUrl: user.avatarUrl,
            emailVerified: user.emailVerified,
            roles: user.roles,
            createdAt: user.createdAt,
        };
    }

    private async generateTokens(user: User): Promise<AuthTokens> {
        const payload: TokenPayload = {
            sub: user.id,
            email: user.email,
            roles: user.roles?.map((role) => role.name) || [],
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('JWT_REFRESH_SECRET'),
                expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN', '7d'),
            }),
        ]);

        return {
            accessToken,
            refreshToken,
            expiresIn: 86400, // 24 hours in seconds
        };
    }
}
