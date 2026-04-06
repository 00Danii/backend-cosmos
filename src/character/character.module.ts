// character/character.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CharacterSkill } from './entities/skill.entity';
import { CharacterService } from './character.service';
import { CharacterController } from './character.controller';
import { UserModule } from 'src/users/users.module';

@Module({
  imports: [TypeOrmModule.forFeature([CharacterSkill]), UserModule],
  controllers: [CharacterController],
  providers: [CharacterService],
  exports: [CharacterService], // Event e Investment lo usan para leer efectos
})
export class CharacterModule {}
