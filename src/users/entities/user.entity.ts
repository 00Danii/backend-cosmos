import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  username!: string;

  @Column({ default: 0 })
  score!: number;

  @Column({ default: 100 })
  balance!: number;

  @Column({ default: 5 })
  energy!: number;
}
