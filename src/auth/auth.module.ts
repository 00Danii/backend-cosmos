// auth/auth.module.ts
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { UserModule } from 'src/users/users.module';
import { RefreshToken } from './entities/refresh-token.entity';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Module({
  imports: [
    UserModule,
    PassportModule,
    ConfigModule,
    TypeOrmModule.forFeature([RefreshToken]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '15m' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    JwtAuthGuard, // disponible globalmente si se registra en APP_GUARD
  ],
  exports: [AuthService, JwtAuthGuard],
})
export class AuthModule {}

/* ── .env ──────────────────────────────────────────
   JWT_SECRET=tu_secreto_muy_largo_y_seguro_aqui
   DB_PATH=./database.sqlite
   ────────────────────────────────────────────── */

/* ── app.module.ts: registrar guard globalmente ────
   providers: [
     { provide: APP_GUARD, useClass: JwtAuthGuard }
   ]
   Con esto, TODAS las rutas requieren JWT por defecto.
   Usa @Public() para las que no lo necesiten.
   ────────────────────────────────────────────── */
