# Documentación del Backend - Toka Project

Este documento proporciona una visión detallada de la arquitectura, funcionalidad, módulos y puntos de enlace (endpoints) del backend del Proyecto Toka.

## 1. Descripción General del Proyecto
El backend de Toka es una aplicación robusta construida con **NestJS**, diseñada para gestionar un ecosistema de juego de simulación económica y financiera. Utiliza **TypeORM** con una base de datos **SQLite** para la persistencia de datos. El sistema implementa autenticación basada en JWT, gestión de sesiones, un sistema de economía dinámica, inversiones, ahorros y recompensas diarias.

### Tecnologías Principales:
- **Framework:** NestJS (Node.js)
- **Base de Datos:** SQLite con TypeORM
- **Autenticación:** Passport.js (JWT y Estrategia Local)
- **Validación:** Class-validator y Class-transformer
- **Seguridad:** Bcrypt para hashing de contraseñas y Guards de JWT.

---

## 2. Funcionalidad Principal
El sistema permite a los usuarios:
1.  **Gestionar su Perfil:** Registro, inicio de sesión y actualización de datos de usuario.
2.  **Economía de Juego:** Ganar dinero mediante "acciones activas" o "ingresos pasivos" (idle income) a través de negocios adquiridos.
3.  **Inversiones y Ahorros:** Invertir en diferentes activos (acciones, cripto, bienes raíces) y gestionar una cuenta de ahorros con interés compuesto.
4.  **Sistema de Misiones:** Completar tareas diarias/semanales para obtener recompensas en efectivo y XP.
5.  **Eventos Dinámicos:** Interactuar con eventos aleatorios del juego que afectan la economía personal y global.
6.  **Ciclos Económicos:** Adaptarse a cambios en la inflación y multiplicadores de ingresos definidos por el sistema de economía global.

---

## 3. Módulos del Sistema

### 3.1 Auth (Autenticación)
Gestiona el ciclo de vida de la identidad del usuario y los tokens de acceso.
- **Funcionalidad:** Registro, login, refresco de tokens y cierre de sesión.
- **Entidades:** `User`, `RefreshToken`.

### 3.2 Users (Usuarios)
Administra los perfiles de usuario, balances de billetera y progresión (nivel/XP).
- **Funcionalidad:** Consulta de perfil, actualización de billetera y estadísticas de progresión.
- **Entidades:** `User`.

### 3.3 Business (Negocios)
Permite la compra y mejora de negocios que generan ingresos pasivos.
- **Funcionalidad:** Compra de negocios, mejoras de nivel (tier) y cálculo de tasa de ingresos pasivos.
- **Entidades:** `Business`.

### 3.4 Savings (Ahorros)
Sistema de banca personal con generación de intereses.
- **Funcionalidad:** Depósitos, retiros y visualización de transacciones de interés.
- **Entidades:** `SavingsAccount`, `SavingsTransaction`.

### 3.5 Investment (Inversiones)
Gestión de portafolios de inversión con diferentes niveles de riesgo y retorno.
- **Funcionalidad:** Apertura de posiciones en acciones/cripto y liquidación de inversiones.
- **Entidades:** `Investment`.

### 3.6 Mission (Misiones)
Sistema de objetivos para incentivar la actividad del usuario.
- **Funcionalidad:** Seguimiento de progreso en misiones y reclamo de recompensas.
- **Entidades:** `Mission`, `UserMission`.

### 3.7 Session (Sesiones de Juego)
Rastrea el tiempo de juego activo y calcula las ganancias acumuladas durante la sesión.
- **Funcionalidad:** Inicio/fin de sesión, latidos (heartbeats) para validar actividad.
- **Entidades:** `Session`.

### 3.8 Daily Rewards (Recompensas Diarias)
Incentiva el login diario mediante un sistema de rachas.
- **Funcionalidad:** Reclamo de recompensas por día consecutivo.
- **Entidades:** `DailyRewardConfig`, `UserDailyReward`, `DailyRewardClaim`.

### 3.9 Economy (Economía Global)
Simula un mercado dinámico que afecta a todos los jugadores.
- **Funcionalidad:** Historial de ciclos económicos, tasas de inflación y multiplicadores.
- **Entidades:** `EconomySnapshot`.

### 3.10 Event (Eventos de Juego)
Eventos aleatorios que requieren una respuesta del jugador.
- **Funcionalidad:** Resolución de eventos pendientes y catálogo de tipos de eventos.
- **Entidades:** `GameEvent`.

### 3.11 Character (Personaje/Habilidades)
Gestiona el árbol de habilidades y bonificaciones pasivas del personaje.
- **Funcionalidad:** Desbloqueo de habilidades y consulta de efectos activos.
- **Entidades:** `CharacterSkill`, `Skill`.

---

## 4. Endpoints Expuestos

Todos los endpoints (excepto los marcados como **Público**) requieren un Bearer Token en el encabezado `Authorization`. El prefijo global de la API es `/api`.

### 4.1 Autenticación (`/auth`)
| Método | Endpoint | Entrada (Body) | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/auth/register` | `RegisterDto` | `User` | Registra un nuevo usuario. (Público) |
| POST | `/auth/login` | `LoginDto` | `{ user, accessToken, refreshToken }` | Inicia sesión. (Público) |
| POST | `/auth/refresh` | `RefreshDto` | `{ accessToken, refreshToken }` | Refresca el token de acceso. (Público) |
| POST | `/auth/logout` | - | `{ message }` | Cierra la sesión actual. |
| GET | `/auth/me` | - | `User` | Retorna los datos del usuario autenticado. |

### 4.2 Usuarios (`/users`)
| Método | Endpoint | Entrada (Body) | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/users/me` | - | `User` | Perfil completo con balance y estadísticas. |
| PATCH | `/users/me` | `UpdateUserDto` | `User` | Actualiza email, username o password. |
| GET | `/users/me/wallet` | - | `{ balance, savings, ... }` | Solo campos financieros. |
| PATCH | `/users/me/wallet` | `UpdateWalletDto` | `User` | Operaciones de crédito/débito manuales. |
| DELETE | `/users/me` | - | `{ message }` | Elimina la cuenta del usuario. |

### 4.3 Negocios (`/business`)
| Método | Endpoint | Parámetros | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/business` | - | `Business[]` | Lista de negocios del usuario. |
| GET | `/business/idle-rate` | - | `{ idleRate }` | Tasa actual de ingresos pasivos por minuto. |
| POST | `/business/purchase/:type` | `type` (URL) | `Business` | Compra un nuevo negocio por tipo. |
| POST | `/business/upgrade/:id` | `id` (URL) | `Business` | Sube de nivel un negocio existente. |

### 4.4 Ahorros (`/savings`)
| Método | Endpoint | Entrada (Body) | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/savings` | - | `SavingsAccount` | Detalles de la cuenta de ahorros. |
| POST | `/savings/deposit` | `DepositDto` | `SavingsAccount` | Deposita dinero en la cuenta de ahorros. |
| POST | `/savings/withdraw` | `WithdrawDto` | `SavingsAccount` | Retira dinero de la cuenta de ahorros. |
| GET | `/savings/transactions` | Query (page, limit) | `SavingsTransaction[]` | Historial de depósitos e intereses. |

### 4.5 Inversiones (`/investment`)
| Método | Endpoint | Entrada/Params | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/investment/portfolio` | - | `Investment[]` | Inversiones activas (abiertas). |
| POST | `/investment/open/:type` | `type` (URL), `amount` | `Investment` | Abre una nueva inversión. |
| POST | `/investment/close/:id` | `id` (URL) | `Investment` | Liquida una inversión y retorna el capital + interés. |

### 4.6 Sesiones (`/sessions`)
| Método | Endpoint | Entrada (Body) | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| POST | `/sessions/start` | `StartSessionDto` | `Session` | Inicia el rastreo de tiempo de juego. |
| POST | `/sessions/heartbeat` | `HeartbeatDto` | `Session` | Actualiza la actividad del usuario en la sesión. |
| POST | `/sessions/end` | `EndSessionDto` | `Session` | Finaliza la sesión y consolida ganancias. |
| GET | `/sessions/active` | - | `Session` | Retorna la sesión actual si existe. |

### 4.7 Misiones (`/mission`)
| Método | Endpoint | Parámetros | Salida (JSON) | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| GET | `/mission` | - | `UserMission[]` | Misiones asignadas al usuario. |
| POST | `/mission/:id/claim` | `id` (URL) | `UserMission` | Reclama la recompensa de una misión completada. |
| GET | `/mission/catalog` | - | `Mission[]` | Catálogo de todas las misiones posibles. |

---

## 5. Estructura de Datos (DTOs Principales)

### **RegisterDto**
- `email`: string (valid email)
- `password`: string (min 6 chars)
- `username`: string

### **UpdateWalletDto**
- `amount`: number (positivo)
- `operation`: `'CREDIT' | 'DEBIT' | 'SAVE' | 'INVEST'`
- `reason`: string

### **HeartbeatDto**
- `activeActions`: number (cantidad de clicks o acciones manuales)
- `activeEarned`: number (dinero generado manualmente)

---

## 6. Base de Datos (Entidades Clave)

- **User:** Almacena el `balance`, `xp`, `level` y credenciales.
- **Business:** Rastrea el `tier`, `baseIncomePerMin` y el `totalEarned` por cada negocio.
- **Investment:** Gestiona el `type` (STOCK, CRYPTO, etc.), `status` (OPEN/CLOSED) y `returnRate`.
- **Session:** Registra la `durationSeconds`, `idleEarned` y `activeEarned` acumulados.
- **EconomySnapshot:** Guarda los datos históricos de `inflationRate` y `cycle` económico.
