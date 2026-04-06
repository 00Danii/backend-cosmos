# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Build
npm run build

# Lint
npm run lint

# Tests
npm run test              # unit tests
npm run test:e2e          # e2e tests
npm run test:cov          # with coverage
```

## Architecture Overview

**NestJS** application with **SQLite/TypeORM** backend for an idle/active game economy system.

### Module Structure

Each domain feature is a self-contained module with `controller.ts`, `service.ts`, `module.ts`, `entities/`, and `dto/`:

- **Auth** (`auth/`) - JWT-based authentication with refresh tokens, bcrypt password hashing
- **Users** (`users/`) - User management, wallet operations, XP/level system
- **Session** (`session/`) - Tracks active play sessions, idle income collection, heartbeat mechanism
- **Business** (`business/`) - Purchasable/upgradeable businesses that generate idle income
- **Character** (`character/`) - Skill tree system with unlockable abilities
- **Economy** (`economy/`) - Global economic cycles (boom/stable/recession/crisis) affecting multipliers
- **Investment** (`investment/`) - Time-based investments with returns tied to economic cycle
- **Event** (`event/`) - Random game events triggered by cron with economic probability
- **Mission** (`mission/`) - Daily missions with progress tracking and rewards

### Key Patterns

- **Global JWT guard** applied via `APP_GUARD` in AppModule; use `@Public()` decorator to bypass
- **Wallet operations** are centralized in `UserService.updateWallet()` with operations: CREDIT, DEBIT, SAVE, INVEST
- **Economic cycle** rotates hourly via cron, affecting income/cost multipliers across Business and Investment modules
- **Idle income** is collected when sessions end or timeout; active income tracked via heartbeats
- **Cron jobs**: Daily mission assignment (midnight), economy rotation (hourly), event dispatch (every 30 min)

### Database

SQLite with `db.sqlite` file. TypeORM configured with `synchronize: true` in development. All entities use UUID primary keys.

### Environment

- `JWT_SECRET` - Required for token signing
- `DB_PATH` - Database path (defaults to `./db.sqlite`)
- Server runs on port 4000 with `/api` global prefix
