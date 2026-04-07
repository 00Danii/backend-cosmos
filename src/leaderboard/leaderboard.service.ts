import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import {
  LeaderboardEntry,
  LeaderboardPeriod,
} from './entities/leaderboard.entity';

@Injectable()
export class LeaderboardService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async getTopUsers(
    period: LeaderboardPeriod = 'all_time',
    limit = 10,
  ): Promise<LeaderboardEntry[]> {
    const query = this.userRepo
      .createQueryBuilder('user')
      .select([
        'user.id',
        'user.username',
        'user.avatarUrl',
        'user.balance',
        'user.totalEarned',
        'user.level',
        'user.createdAt',
      ])
      .orderBy('user.totalEarned', 'DESC')
      .limit(limit);

    if (period === 'daily') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      query.andWhere('user.createdAt >= :date', { date: yesterday });
    } else if (period === 'weekly') {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      query.andWhere('user.createdAt >= :date', { date: lastWeek });
    }

    const users = await query.getMany();

    return users.map((user, index) => ({
      user: {
        id: user.id,
        username: user.username || 'Anónimo',
        avatarUrl: user.avatarUrl,
      },
      balance: Number(user.balance),
      totalEarned: Number(user.totalEarned),
      level: user.level,
      rank: index + 1,
    }));
  }

  async getUserRank(
    userId: string,
    period: LeaderboardPeriod = 'all_time',
  ): Promise<LeaderboardEntry | null> {
    const currentUser = await this.userRepo.findOne({
      where: { id: userId },
      select: [
        'id',
        'username',
        'avatarUrl',
        'balance',
        'totalEarned',
        'level',
        'createdAt',
      ],
    });

    if (!currentUser) return null;

    // Calculate rank by counting users with higher totalEarned
    const query = this.userRepo
      .createQueryBuilder('user')
      .select('user.id')
      .where('user.totalEarned > :earned', { earned: currentUser.totalEarned });

    if (period === 'daily') {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      query.andWhere('user.createdAt >= :date', { date: yesterday });
    } else if (period === 'weekly') {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      query.andWhere('user.createdAt >= :date', { date: lastWeek });
    }

    const usersAbove = await query.getCount();

    return {
      user: {
        id: currentUser.id,
        username: currentUser.username || 'Anónimo',
        avatarUrl: currentUser.avatarUrl,
      },
      balance: Number(currentUser.balance),
      totalEarned: Number(currentUser.totalEarned),
      level: currentUser.level,
      rank: usersAbove + 1,
    };
  }
}
