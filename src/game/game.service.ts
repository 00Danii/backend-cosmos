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

    // RESCATE (muy importante)
    if (user.balance <= 0 && user.energy <= 0) {
      user.energy = 3;
    }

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

  // ACTION
  async action(sessionId: string, type: string = 'tick') {
    const game = await this.gameRepository.findOneBy({ id: sessionId });

    if (!game || !game.isActive) {
      throw new Error('Juego no encontrado o ya finalizado');
    }

    game.tick += 1;

    // multiplicador más balanceado
    game.multiplier = 1 + game.tick * 0.12;

    // reward base
    game.reward = game.bet * game.multiplier;

    // BOOST (más agresivo)
    if (type === 'boost') {
      game.multiplier += 0.8; // antes 0.5
      game.riskModifier *= 1.6; // más peligro
      game.reward = game.bet * game.multiplier;
    }

    // SECURE (mejorado)
    if (type === 'secure') {
      const user = await this.userRepository.findOneBy({ id: game.userId });

      if (user) {
        const secured = game.reward * 0.4; // antes 30%
        user.balance += secured;

        game.reward *= 0.6; // pierdes parte pero sigues

        await this.userRepository.save(user);
      }
    }

    // crash base
    const baseCrash = 1 - Math.exp(-0.12 * game.tick);

    // eventos
    let event: 'boost' | 'high_risk' | 'safe_zone' | null = null;

    const eventRoll = Math.random();

    if (eventRoll < 0.08) {
      event = 'boost';
      game.multiplier += 1;
      game.reward = game.bet * game.multiplier;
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
      message: this.getMessage(type, event, game.crashed),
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

  // MENSAJES (CLAVE para entender el juego)
  getMessage(type: string, event: string | null, crashed: boolean) {
    if (crashed) return 'CRASH! Perdiste todo';

    if (type === 'boost') return 'BOOST: más ganancia, más riesgo';
    if (type === 'secure') return 'Aseguraste parte de tus ganancias';

    if (event === 'boost') return 'Evento boost!';
    if (event === 'high_risk') return 'Zona de alto riesgo';
    if (event === 'safe_zone') return 'Zona segura';

    return 'Subiendo...';
  }
}
