// auth/refresh-token.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  tokenHash!: string; // nunca se guarda el token en claro

  @Column()
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'datetime' })
  expiresAt!: Date;

  @Column({ nullable: true })
  userAgent!: string; // dispositivo que inició sesión

  @Column({ nullable: true })
  ip!: string;

  @Column({ default: false })
  revoked: boolean = false;

  @CreateDateColumn()
  createdAt!: Date;
}
