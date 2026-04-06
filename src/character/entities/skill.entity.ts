// character/skill.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from 'src/users/entities/user.entity';

export enum SkillCategory {
  PERSONAL_FINANCE = 'personal_finance',
  BUSINESS = 'business',
  INVESTMENT = 'investment',
  RISK_MANAGEMENT = 'risk_management',
}

// Catálogo estático de habilidades disponibles
export const SKILL_CATALOG = [
  {
    id: 'pf_1',
    category: SkillCategory.PERSONAL_FINANCE,
    name: 'Presupuesto básico',
    cost: 100,
    requires: null,
    effect: 'savings_bonus:0.05',
  },
  {
    id: 'pf_2',
    category: SkillCategory.PERSONAL_FINANCE,
    name: 'Fondo de emergencia',
    cost: 300,
    requires: 'pf_1',
    effect: 'crisis_protection:0.10',
  },
  {
    id: 'pf_3',
    category: SkillCategory.PERSONAL_FINANCE,
    name: 'Educación financiera',
    cost: 500,
    requires: 'pf_2',
    effect: 'all_income:0.08',
  },
  {
    id: 'biz_1',
    category: SkillCategory.BUSINESS,
    name: 'Administración',
    cost: 200,
    requires: null,
    effect: 'operating_cost:-0.10',
  },
  {
    id: 'biz_2',
    category: SkillCategory.BUSINESS,
    name: 'Marketing',
    cost: 400,
    requires: 'biz_1',
    effect: 'business_income:0.15',
  },
  {
    id: 'biz_3',
    category: SkillCategory.BUSINESS,
    name: 'Automatización',
    cost: 800,
    requires: 'biz_2',
    effect: 'idle_multiplier:0.20',
  },
  {
    id: 'inv_1',
    category: SkillCategory.INVESTMENT,
    name: 'Análisis básico',
    cost: 300,
    requires: null,
    effect: 'investment_return:0.05',
  },
  {
    id: 'inv_2',
    category: SkillCategory.INVESTMENT,
    name: 'Diversificación',
    cost: 600,
    requires: 'inv_1',
    effect: 'risk_reduction:0.15',
  },
  {
    id: 'rm_1',
    category: SkillCategory.RISK_MANAGEMENT,
    name: 'Seguros básicos',
    cost: 250,
    requires: null,
    effect: 'event_damage:-0.10',
  },
  {
    id: 'rm_2',
    category: SkillCategory.RISK_MANAGEMENT,
    name: 'Gestión de crisis',
    cost: 700,
    requires: 'rm_1',
    effect: 'event_damage:-0.25',
  },
];

@Entity('character_skills')
export class CharacterSkill {
  @PrimaryGeneratedColumn('uuid')
  id!: string;
  @Column()
  userId!: string;
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;
  @Column()
  skillId!: string; // ref a SKILL_CATALOG
  @Column({ type: 'datetime' })
  unlockedAt!: Date;
}
