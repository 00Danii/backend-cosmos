// user/user.service.ts
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateWalletDto, WalletOperation } from './dto/update-wallet.dto';
import { CreateUserDto } from './dto/create-user.dto';
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // ── Crear usuario (llamado desde AuthService) ──
  async create(data: CreateUserDto & { passwordHash: string }): Promise<User> {
    const exists = await this.userRepo.findOneBy({ email: data.email });
    if (exists) throw new ConflictException('Email ya registrado');

    const user = this.userRepo.create({
      email: data.email,
      passwordHash: data.passwordHash,
      username: data.username,
      isActive: true,
      balance: 500,
      savings: 0,
      totalEarned: 0,
      totalSpent: 0,
      level: 1,
      xp: 0,
      streak: 0,
    });
    return this.userRepo.save(user);
  }

  // ── Perfil ──────────────────────────────────
  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findOneBy({ email });
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    await this.userRepo.update(id, dto);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.userRepo.delete(id);
  }

  // ── Wallet ──────────────────────────────────
  async updateWallet(id: string, dto: UpdateWalletDto): Promise<User> {
    const user = await this.findById(id);

    switch (dto.operation) {
      case WalletOperation.CREDIT:
        user.balance += dto.amount;
        user.totalEarned += dto.amount;
        break;

      case WalletOperation.DEBIT:
        if (user.balance < dto.amount)
          throw new BadRequestException('Saldo insuficiente');
        user.balance -= dto.amount;
        user.totalSpent += dto.amount;
        break;

      case WalletOperation.SAVE:
        if (user.balance < dto.amount)
          throw new BadRequestException('Saldo insuficiente');
        user.balance -= dto.amount;
        user.savings += dto.amount;
        break;

      case WalletOperation.INVEST:
        if (user.balance < dto.amount)
          throw new BadRequestException('Saldo insuficiente');
        user.balance -= dto.amount;
        // InvestmentModule toma el control desde aquí
        break;
    }

    user.lastActiveAt = new Date();
    return this.userRepo.save(user);
  }

  // ── Stats ───────────────────────────────────
  async getStats(id: string) {
    const user = await this.findById(id);
    return {
      balance: user.balance,
      savings: user.savings,
      totalEarned: user.totalEarned,
      totalSpent: user.totalSpent,
      savingsRate:
        user.totalEarned > 0 ? (user.savings / user.totalEarned) * 100 : 0,
      riskScore: user.riskScore,
      stabilityScore: user.stabilityScore,
      level: user.level,
      xp: user.xp,
      streak: user.streak,
    };
  }

  // ── XP / Nivel ──────────────────────────────
  async addXp(id: string, amount: number): Promise<User> {
    const user = await this.findById(id);
    user.xp += amount;
    const newLevel = Math.floor(user.xp / 1000) + 1;
    if (newLevel > user.level) user.level = newLevel;
    return this.userRepo.save(user);
  }

  // ── Bulk operations ─────────────────────────
  async findAll(): Promise<User[]> {
    return this.userRepo.find();
  }

  async findRecentlyActive(cutoff: Date): Promise<User[]> {
    return this.userRepo.findBy({ lastActiveAt: MoreThan(cutoff) });
  }
}
