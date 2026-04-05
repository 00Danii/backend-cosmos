/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GameSession } from './entities/game-session.entity';
import { User } from 'src/users/entities/user.entity';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(GameSession)
    private gameRepository: Repository<GameSession>,

    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  // START
  async startGame(userId: string) {
    const user = await this.userRepository.findOneBy({ id: userId });

    if (!user) throw new Error('Usuario no encontrado');

    // sistema balance + energía
    if (user.balance >= 10) {
      user.balance -= 10;
    } else if (user.energy > 0) {
      user.energy -= 1;
    } else {
      throw new Error('No tienes suficiente balance o energía para jugar');
    }

    await this.userRepository.save(user);

    const game = this.gameRepository.create({
      userId,
      bet: 10,
      riskModifier: 1,
    });

    return this.gameRepository.save(game);
  }

  // ACTION (tick / boost / secure)
  async action(sessionId: string, type: string) {
    const game = await this.gameRepository.findOneBy({ id: sessionId });

    if (!game || !game.isActive) {
      throw new Error('Juego no encontrado o ya finalizado');
    }

    game.tick += 1;

    // multiplicador
    game.multiplier = 1 + game.tick * 0.15;

    // acciones del jugador
    if (type === 'boost') {
      game.multiplier += 0.5;
      game.riskModifier *= 1.4;
    }

    if (type === 'secure') {
      const user = await this.userRepository.findOneBy({ id: game.userId });
      if (user) {
        const secured = game.reward * 0.3;
        user.balance += secured;
        game.reward *= 0.7;
        await this.userRepository.save(user);
      }
    }

    // reward
    game.reward = game.bet * game.multiplier;

    // crash no lineal
    const baseCrash = 1 - Math.exp(-0.12 * game.tick);

    // eventos
    let event: 'boost' | 'high_risk' | 'safe_zone' | null = null;

    const eventRoll = Math.random();

    if (eventRoll < 0.08) {
      event = 'boost';
      game.multiplier += 1;
    } else if (eventRoll < 0.15) {
      event = 'high_risk';
      game.riskModifier *= 1.5;
    } else if (eventRoll < 0.2) {
      event = 'safe_zone';
      game.riskModifier *= 0.5;
    }

    const crashChance = baseCrash * game.riskModifier;

    // crash
    if (Math.random() < crashChance) {
      game.isActive = false;
      game.reward = 0;
      game.crashed = true;
    }

    await this.gameRepository.save(game);

    return {
      multiplier: game.multiplier,
      reward: game.reward,
      crashed: game.crashed,
      event,
      tick: game.tick,
    };
  }

  // CASHOUT
  async cashout(sessionId: string) {
    const game = await this.gameRepository.findOneBy({ id: sessionId });

    if (!game || !game.isActive) {
      throw new Error('Juego no encontrado o ya finalizado');
    }

    const user = await this.userRepository.findOneBy({ id: game.userId });

    if (!user) throw new Error('Usuario no encontrado');

    user.balance += game.reward;
    user.score += game.reward;

    game.isActive = false;

    await this.userRepository.save(user);
    await this.gameRepository.save(game);

    return {
      reward: game.reward,
      balance: user.balance,
      energy: user.energy,
    };
  }
}
