/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// auth/auth.service.ts
import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { UserService } from 'src/users/users.service';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto } from './dto/register.dt0';
import { JwtPayload } from './strategies/jwt.strategy';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    @InjectRepository(RefreshToken)
    private tokenRepo: Repository<RefreshToken>,
  ) {}

  // ── Registro ────────────────────────────────
  async register(dto: RegisterDto) {
    const exists = await this.userService.findByEmail(dto.email);
    if (exists) throw new ConflictException('Email ya registrado');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = await this.userService.create({ ...dto, passwordHash });
    return this.generateTokens(user);
  }

  // ── Validar credenciales (usado por LocalStrategy) ──
  async validateUser(email: string, password: string) {
    const user = await this.userService.findByEmail(email);
    if (!user) return null;
    const valid = await bcrypt.compare(password, user.passwordHash);
    return valid ? user : null;
  }

  // ── Login ────────────────────────────────────
  async login(user: any, meta?: { userAgent?: string; ip?: string }) {
    return this.generateTokens(user, meta);
  }

  // ── Refresh ──────────────────────────────────
  async refresh(rawToken: string) {
    const tokens = await this.tokenRepo.find({
      where: { revoked: false },
      relations: ['user'],
    });

    let matched: RefreshToken | undefined;
    for (const t of tokens) {
      if (await bcrypt.compare(rawToken, t.tokenHash)) {
        matched = t;
        break;
      }
    }

    if (!matched || matched.expiresAt < new Date())
      throw new UnauthorizedException('Refresh token inválido o expirado');

    matched.revoked = true;
    await this.tokenRepo.save(matched);
    return this.generateTokens(matched.user);
  }

  // ── Logout ───────────────────────────────────
  async logout(userId: string) {
    await this.tokenRepo.update({ userId, revoked: false }, { revoked: true });
  }

  // ── Helpers privados ─────────────────────────
  private async generateTokens(
    user: any,
    meta?: { userAgent?: string; ip?: string },
  ) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      level: user.level,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_SECRET'),
      expiresIn: '15m',
    });

    const rawRefresh = uuidv4();
    const refreshHash = await bcrypt.hash(rawRefresh, 8);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 días

    await this.tokenRepo.save({
      tokenHash: refreshHash,
      userId: user.id,
      expiresAt,
      ...meta,
    });

    return { accessToken, refreshToken: rawRefresh, user: payload };
  }
}
