// clicker/clicker.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/users/entities/user.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class ClickerService {
  // Configuración del sistema de clicks
  private readonly BASE_CLICK_VALUE = 1; // $1 por click base
  private readonly ENERGY_PER_CLICK = 5; // 5 energía por click
  private readonly ENERGY_REGEN_PER_MIN = 10; // 10 energía por minuto
  private readonly STREAK_WINDOW_MS = 2000; // 2 segundos entre clicks para mantener racha
  private readonly STREAK_BONUS_PER_HIT = 0.1; // +10% por hit consecutivo
  private readonly MAX_STREAK_BONUS = 2.0; // máximo +200% bonus

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private userService: UserService,
  ) {}

  /**
   * Procesa un click activo del usuario
   * - Verifica energía suficiente
   * - Calcula bonus por racha
   * - Actualiza balance y estadísticas
   */
  async handleClick(userId: string): Promise<{
    earned: number;
    energyLeft: number;
    streak: number;
    multiplier: number;
    isCrit: boolean;
  }> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }

    // Regenerar energía basada en tiempo transcurrido
    await this.regenerateEnergy(user);

    // Verificar energía suficiente
    if (user.energy < this.ENERGY_PER_CLICK) {
      throw new BadRequestException(
        `Energía insuficiente. Necesitas ${this.ENERGY_PER_CLICK} energía. Recarga: ${this.ENERGY_REGEN_PER_MIN}/min`,
      );
    }

    const now = new Date();
    const lastClick = user.lastClickAt?.getTime() ?? 0;
    const timeSinceLastClick = now.getTime() - lastClick;

    // Calcular racha: si click dentro de la ventana, mantiene/incrementa racha
    if (timeSinceLastClick <= this.STREAK_WINDOW_MS && timeSinceLastClick > 0) {
      user.clickStreak = Math.min(user.clickStreak + 1, 1000);
    } else if (timeSinceLastClick > this.STREAK_WINDOW_MS * 2) {
      // Perdió la racha si pasó más del doble del tiempo
      user.clickStreak = 1;
    } else {
      user.clickStreak = 1;
    }

    // Calcular multiplicador por racha
    const streakMultiplier = 1 + Math.min(
      user.clickStreak * this.STREAK_BONUS_PER_HIT,
      this.MAX_STREAK_BONUS,
    );

    // Chance de crítico basado en racha (max 30%)
    const critChance = Math.min(user.clickStreak * 0.01, 0.3);
    const isCrit = Math.random() < critChance;
    const critMultiplier = isCrit ? 2 : 1;

    // Calcular ganancia
    const baseEarned = this.BASE_CLICK_VALUE * streakMultiplier * critMultiplier;
    const earned = parseFloat(baseEarned.toFixed(2));

    // Consumir energía
    user.energy = parseFloat((user.energy - this.ENERGY_PER_CLICK).toFixed(1));
    user.lastClickAt = now;
    user.lastEnergyTickAt = now;

    // Actualizar estadísticas
    user.totalClicks += 1;
    user.totalClickEarned = parseFloat(
      (user.totalClickEarned + earned).toFixed(2),
    );

    await this.userRepo.save(user);

    // Actualizar wallet
    await this.userService.updateWallet(userId, {
      amount: earned,
      operation: WalletOperation.CREDIT,
      reason: 'active_click',
    });

    return {
      earned,
      energyLeft: user.energy,
      streak: user.clickStreak,
      multiplier: streakMultiplier * critMultiplier,
      isCrit,
    };
  }

  /**
   * Regenera energía basada en el tiempo transcurrido
   */
  private async regenerateEnergy(user: User): Promise<void> {
    if (!user.lastEnergyTickAt) {
      user.lastEnergyTickAt = new Date();
      await this.userRepo.save(user);
      return;
    }

    const now = new Date();
    const minutesElapsed =
      (now.getTime() - user.lastEnergyTickAt.getTime()) / 60000;

    if (minutesElapsed < 0.1) return; // Mínimo 6 segundos entre regeneraciones

    const regenAmount = minutesElapsed * this.ENERGY_REGEN_PER_MIN;
    const newEnergy = Math.min(
      user.energy + regenAmount,
      user.maxEnergy,
    );

    if (newEnergy > user.energy) {
      user.energy = parseFloat(newEnergy.toFixed(1));
      user.lastEnergyTickAt = now;
      await this.userRepo.save(user);
    }
  }

  /**
   * Obtiene el estado actual de energía del usuario
   */
  async getEnergyState(userId: string): Promise<{
    energy: number;
    maxEnergy: number;
    regenRate: number;
    timeToFull: number;
  }> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }

    await this.regenerateEnergy(user);

    const energyMissing = user.maxEnergy - user.energy;
    const minutesToFull = energyMissing / this.ENERGY_REGEN_PER_MIN;

    return {
      energy: user.energy,
      maxEnergy: user.maxEnergy,
      regenRate: this.ENERGY_REGEN_PER_MIN,
      timeToFull: Math.ceil(minutesToFull * 60), // segundos
    };
  }

  /**
   * Compra upgrade de energía máxima
   */
  async buyEnergyUpgrade(userId: string): Promise<{ maxEnergy: number }> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) {
      throw new BadRequestException('Usuario no encontrado');
    }

    const upgradeCost = (user.maxEnergy - 100) * 10; // $10 por punto de energía
    const upgradeAmount = 50; // +50 energía por compra

    if (user.balance < upgradeCost && upgradeCost > 0) {
      throw new BadRequestException('Saldo insuficiente');
    }

    if (user.maxEnergy >= 500) {
      throw new BadRequestException('Energía máxima alcanzada');
    }

    if (upgradeCost > 0) {
      await this.userService.updateWallet(userId, {
        amount: upgradeCost,
        operation: WalletOperation.DEBIT,
        reason: 'energy_upgrade',
      });
    }

    user.maxEnergy = Math.min(user.maxEnergy + upgradeAmount, 500);
    user.energy = user.maxEnergy; // Recarga completa gratis con la compra
    await this.userRepo.save(user);

    return { maxEnergy: user.maxEnergy };
  }
}
