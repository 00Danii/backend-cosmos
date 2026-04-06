// character/character.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CharacterSkill, SKILL_CATALOG } from './entities/skill.entity';
import { UserService } from 'src/users/users.service';
import { WalletOperation } from 'src/users/dto';

@Injectable()
export class CharacterService {
  constructor(
    @InjectRepository(CharacterSkill)
    private skillRepo: Repository<CharacterSkill>,
    private userService: UserService,
  ) {}

  async getTree(userId: string) {
    const unlocked = await this.skillRepo.findBy({ userId });
    const unlockedIds = new Set(unlocked.map((s) => s.skillId));
    return SKILL_CATALOG.map((skill) => ({
      ...skill,
      unlocked: unlockedIds.has(skill.id),
      available:
        !unlockedIds.has(skill.id) &&
        (!skill.requires || unlockedIds.has(skill.requires)),
    }));
  }

  async unlock(userId: string, skillId: string) {
    const def = SKILL_CATALOG.find((s) => s.id === skillId);
    if (!def) throw new BadRequestException('Habilidad no existe');

    const unlocked = await this.skillRepo.findBy({ userId });
    const ids = new Set(unlocked.map((s) => s.skillId));
    if (ids.has(skillId)) throw new BadRequestException('Ya desbloqueada');
    if (def.requires && !ids.has(def.requires))
      throw new BadRequestException('Desbloquea el prerequisito primero');

    await this.userService.updateWallet(userId, {
      amount: def.cost,
      operation: WalletOperation.DEBIT,
      reason: 'skill_unlock',
    });
    await this.skillRepo.save(
      this.skillRepo.create({ userId, skillId, unlockedAt: new Date() }),
    );
    await this.userService.addXp(userId, 50);
    return this.getTree(userId);
  }

  // Retorna efectos activos del usuario (usado por Event, Investment)
  async getActiveEffects(
    userId: string,
  ): Promise<{ key: string; value: number }[]> {
    const unlocked = await this.skillRepo.findBy({ userId });
    const ids = new Set(unlocked.map((s) => s.skillId));
    return SKILL_CATALOG.filter((s) => ids.has(s.id)).map((s) => {
      const [key, val] = s.effect.split(':');
      return { key, value: parseFloat(val) };
    });
  }
}
