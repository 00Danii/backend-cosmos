import { User } from '../../users/entities/user.entity';

export interface LeaderboardEntry {
  user: Pick<User, 'id' | 'username' | 'avatarUrl'>;
  balance: number;
  totalEarned: number;
  level: number;
  rank: number;
}

export type LeaderboardPeriod = 'daily' | 'weekly' | 'all_time';
