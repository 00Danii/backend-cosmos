// business/business.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

export enum BusinessType {
  COFFEE_SHOP = 'coffee_shop',
  RESTAURANT = 'restaurant',
  TECH_STARTUP = 'tech_startup',
  REAL_ESTATE = 'real_estate',
  FRANCHISE = 'franchise',
}

@Entity('businesses')
export class Business {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  userId!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column({ type: 'text' })
  type!: BusinessType;
  @Column()
  name!: string;
  @Column({ default: 1 })
  tier!: number; // 1–5
  @Column({ default: true })
  isActive!: boolean;

  // ingresos base + multiplicador de eventos
  @Column({ type: 'decimal', default: 0, precision: 10, scale: 4 })
  baseIncomePerMin!: number;
  @Column({ type: 'decimal', default: 1, precision: 5, scale: 2 })
  incomeMultiplier!: number;

  @Column({ type: 'decimal', default: 0, precision: 10, scale: 2 })
  operatingCostPerDay!: number;
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  totalEarned!: number;
  @Column({ type: 'decimal', default: 0, precision: 12, scale: 2 })
  purchasePrice!: number;

  @CreateDateColumn()
  purchasedAt!: Date;
  @Column({ nullable: true })
  lastUpgradedAt!: Date;
}

// Catálogo de tiers por tipo (podría ir en un JSON de config)
export const BUSINESS_TIERS: Record<
  BusinessType,
  { cost: number; incomePerMin: number; name: string }[]
> = {
  [BusinessType.COFFEE_SHOP]: [
    { cost: 500, incomePerMin: 2, name: 'Cafetería de barrio' },
    { cost: 2000, incomePerMin: 6, name: 'Café con terraza' },
    { cost: 8000, incomePerMin: 15, name: 'Cadena local' },
    { cost: 30000, incomePerMin: 40, name: 'Marca reconocida' },
    { cost: 100000, incomePerMin: 100, name: 'Franquicia nacional' },
  ],
  [BusinessType.RESTAURANT]: [
    { cost: 2000, incomePerMin: 8, name: 'Fonda' },
    { cost: 8000, incomePerMin: 20, name: 'Restaurante' },
    { cost: 25000, incomePerMin: 55, name: 'Gourmet' },
    { cost: 80000, incomePerMin: 130, name: 'Cadena regional' },
    { cost: 250000, incomePerMin: 350, name: 'Imperio culinario' },
  ],
  [BusinessType.TECH_STARTUP]: [
    { cost: 5000, incomePerMin: 12, name: 'Startup' },
    { cost: 20000, incomePerMin: 35, name: 'Scale-up' },
    { cost: 80000, incomePerMin: 90, name: 'Unicornio' },
    { cost: 300000, incomePerMin: 250, name: 'Big Tech' },
    { cost: 1000000, incomePerMin: 700, name: 'Monopolio' },
  ],
  [BusinessType.REAL_ESTATE]: [
    { cost: 10000, incomePerMin: 20, name: 'Depa en renta' },
    { cost: 40000, incomePerMin: 60, name: 'Edificio' },
    { cost: 150000, incomePerMin: 160, name: 'Plaza comercial' },
    { cost: 500000, incomePerMin: 450, name: 'Torre' },
    { cost: 2000000, incomePerMin: 1200, name: 'Conglomerado' },
  ],
  [BusinessType.FRANCHISE]: [
    { cost: 20000, incomePerMin: 40, name: 'Franquicia básica' },
    { cost: 80000, incomePerMin: 110, name: 'Región' },
    { cost: 300000, incomePerMin: 300, name: 'Nacional' },
    { cost: 1000000, incomePerMin: 800, name: 'Internacional' },
    { cost: 5000000, incomePerMin: 2000, name: 'Global' },
  ],
};
