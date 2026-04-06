// auth/decorators/public.decorator.ts
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * Marca una ruta como pública (sin JWT requerido).
 * Úsalo cuando el guard esté registrado globalmente en app.module.ts
 *
 * @example
 * @Public()
 * @Post('register')
 * register(@Body() dto: RegisterDto) { ... }
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
