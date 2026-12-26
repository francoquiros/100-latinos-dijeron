# Product Requirements Document (PRD)

# 100 Latinos Dijeron — Edición Navideña

| Campo | Valor |
|---|---|
| Versión | 1.0 |
| Alcance | MVP |
| Fecha | 2026-12-24 |
| Estado | Ready for Development |
| Tipo de producto | Aplicación web local |

## 1. Product Overview

Desarrollar una aplicación web inspirada en el programa
100 Latinos Dijeron, que permita organizar partidas
presenciales mediante dos interfaces sincronizadas
en tiempo real:

- Pantalla de presentación para los participantes.
- Panel de administración para el presentador.

La aplicación debe funcionar dentro de una red local,
sin depender de servicios externos ni de una conexión
a Internet durante el juego.

La configuración, las preguntas, las respuestas y sus
puntuaciones deben administrarse mediante archivos JSON,
permitiendo reutilizar la aplicación para diferentes
eventos sin modificar el código fuente.

La primera versión estará enfocada exclusivamente en
la modalidad sencilla del juego.

## 2. Product Goals

- Facilitar la organización de partidas presenciales.
- Automatizar la puntuación.
- Automatizar los errores, multiplicadores y robos.
- Controlar la partida desde un teléfono o computadora.
- Proporcionar una experiencia visual atractiva en TV.
- Permitir personalizar el contenido mediante JSON.
- Minimizar la configuración previa al juego.
- Funcionar sin conexión a Internet.
- Mantener una arquitectura sencilla y extensible.

## 3. Users

### 3.1. Administrator

Persona responsable de controlar la partida.

Responsabilidades:

- Configurar el juego.
- Consultar preguntas y respuestas.
- Validar verbalmente las respuestas.
- Revelar respuestas correctas.
- Registrar errores.
- Gestionar robos.
- Avanzar entre rondas.
- Controlar la presentación.

### 3.2. Players

Participantes organizados en dos equipos.

Los jugadores responden verbalmente y no necesitan
interactuar directamente con la aplicación.

### 3.3. Audience

Personas que observan la partida mediante la pantalla
de presentación.

## 4. MVP Scope

### 4.1. P0 — Must Have

- Dos equipos.
- Carga automática de configuración JSON.
- Carga automática de preguntas JSON.
- Carga manual de archivos JSON.
- Validación de archivos.
- Pantalla de configuración.
- Pantalla de administración.
- Pantalla de presentación.
- Sincronización en tiempo real.
- Revelación manual de respuestas.
- Registro de errores.
- Robo de puntos.
- Multiplicadores por ronda.
- Puntuación automática.
- Deshacer última acción.
- Persistencia del estado.
- Recuperación de partida.
- Reconexión automática.
- Pantalla de ganador.
- Funcionamiento en red local.

### 4.2. P1 — Should Have

- Diseño navideño.
- Animaciones básicas.
- Efectos de sonido.
- Transiciones entre rondas.
- Celebración del equipo ganador.

### 4.3. Out of Scope

- Fast Money o dinero rápido.
- Timbres electrónicos.
- Temporizadores de respuesta.
- Reconocimiento de voz.
- Validación automática de respuestas.
- Editor visual de preguntas.
- Autenticación y gestión de usuarios.
- Múltiples partidas simultáneas.
- Bases de datos.
- Servicios en la nube.
- Historial de partidas anteriores.
- Desempates automáticos.
- Selector de temas visuales.
- Detección continua de cambios en archivos JSON.

## 5. Technology Stack

### 5.1. Frontend

| Technology | Purpose |
|---|---|
| React | User interfaces |
| TypeScript | Static typing |
| Vite | Development and build tooling |
| React Router | Application routing |
| CSS Modules | Component styling |
| React Hooks | Local UI state |
| React Context API | Shared client state |
| Socket.IO Client | Real-time communication |
| Web Audio API | Sound effects |

### 5.2. Backend

| Technology | Purpose |
|---|---|
| Node.js | Server runtime |
| TypeScript | Static typing |
| Express | HTTP server |
| Socket.IO | Real-time communication |
| Zod | Runtime validation |
| Node.js File System | File management |
| JSON | Configuration and persistence |

### 5.3. Development and Testing

| Technology | Purpose |
|---|---|
| npm | Package management |
| tsx | TypeScript development runtime |
| concurrently | Concurrent development processes |
| Vitest | Unit testing |
| Playwright | End-to-end testing |
| TypeScript Compiler | Type checking and server build |

### 5.4. Technology Constraints

The following technologies will not be used in the MVP:

- Redux.
- Zustand.
- Next.js.
- Material UI.
- Tailwind CSS.
- PostgreSQL.
- MongoDB.
- Firebase.
- Docker.
- External cloud services.

### 5.5. Dependencies

Frontend:

```bash
npm install react react-dom react-router-dom socket.io-client
```

Backend:

```bash
npm install express socket.io zod
```

Development:

```bash
npm install -D typescript vite @vitejs/plugin-react \
  tsx vitest @playwright/test concurrently \
  @types/node @types/express \
  @types/react @types/react-dom
```

## 6. System Architecture

### 6.1. Architecture Overview

```mermaid
flowchart TD
    CONFIG[config.json] --> SERVER
    QUESTIONS[questions.json] --> SERVER

    subgraph Backend
        SERVER[Node.js + Express]
        ENGINE[Game Engine]
        VALIDATION[Zod Validation]
        SOCKET[Socket.IO]
        PERSISTENCE[Persistence Service]

        SERVER --> ENGINE
        SERVER --> VALIDATION
        SERVER --> SOCKET
        ENGINE --> PERSISTENCE
    end

    PERSISTENCE --> STATE[game-state.json]

    SOCKET <--> ADMIN[Admin UI]
    SOCKET --> DISPLAY[Display UI]
    SERVER <--> SETUP[Setup UI]
```

### 6.2. Architecture Principles

- The server is the single source of truth.
- The Game Engine owns all business logic.
- The Game Engine must be framework-independent.
- Clients must not independently calculate game results.
- The administrator sends actions to the server.
- The server validates and executes actions.
- The server broadcasts updated game states.
- The display receives only public information.
- Shared types and schemas are used across the application.
- Configuration and content remain independent of code.
- All runtime resources are hosted locally.

### 6.3. Deployment Architecture

A single computer hosts the application.

Both the administrator and presentation connect
to the same server through the local network.

The host computer may also run the presentation
while connected to a television through HDMI.

```mermaid
flowchart TD
    SERVER[Host Computer - Local Server]
    WIFI[Local Wi-Fi Network]
    PHONE[Administrator - Phone]
    TV[Presentation - Computer or TV]

    SERVER --- WIFI
    WIFI --- PHONE
    WIFI --- TV
```

## 7. Project Structure

```text
100-latinos-dijeron/
├── config/
│   ├── config.json
│   └── questions.json
├── client/
│   ├── public/
│   │   └── assets/
│   │       ├── audio/
│   │       ├── fonts/
│   │       └── images/
│   └── src/
│       ├── components/
│       ├── pages/
│       │   ├── Setup/
│       │   ├── Admin/
│       │   └── Display/
│       ├── hooks/
│       ├── context/
│       ├── services/
│       ├── styles/
│       ├── App.tsx
│       └── main.tsx
├── server/
│   └── src/
│       ├── engine/
│       ├── config/
│       ├── socket/
│       ├── routes/
│       ├── persistence/
│       └── index.ts
├── shared/
│   ├── types/
│   ├── schemas/
│   └── constants/
├── data/
│   └── game-state.json
├── tests/
│   ├── unit/
│   └── e2e/
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── .gitignore
├── PRD.md
└── README.md
```

The project will use a single repository and a
root package.json.

## 8. Application Routes

| Route | Purpose |
|---|---|
| / | Redirect based on current game state |
| /setup | Game configuration |
| /admin | Administrator dashboard |
| /display | Public presentation |

In production, Express must serve the frontend
generated by Vite.

All routes must be available through a single port.

Default port: 3000.

## 9. Configuration Management

### 9.1. Configuration Files

The application uses two configuration files:

- config/config.json
- config/questions.json

The files define the game configuration and content.

The application must not modify the original files
during a game.

### 9.2. Game Configuration

File: config/config.json

```json
{
  "title": "100 Latinos Dijeron",
  "subtitle": "Edición Navideña",
  "teams": [
    {
      "id": "A",
      "name": "Equipo A"
    },
    {
      "id": "B",
      "name": "Equipo B"
    }
  ],
  "roundMultipliers": [1, 1, 2, 2, 3],
  "maxStrikes": 3,
  "includeStealAnswerPoints": true,
  "soundsEnabled": true
}
```

### 9.3. Configuration Properties

| Property | Type | Description |
|---|---|---|
| title | string | Game title |
| subtitle | string | Game subtitle |
| teams | TeamConfig[] | Exactly two teams |
| roundMultipliers | number[] | Multipliers by round |
| maxStrikes | number | Errors before steal |
| includeStealAnswerPoints | boolean | Include steal answer points |
| soundsEnabled | boolean | Enable sound effects |

The number of rounds is determined by the length
of roundMultipliers.

Example:

```json
"roundMultipliers": [1, 1, 2, 2, 3]
```

This configuration defines five rounds.

### 9.4. Questions File

File: config/questions.json

```json
[
  {
    "id": "q01",
    "question": "¿Qué no puede faltar en una cena navideña?",
    "answers": [
      {
        "text": "Tamales",
        "points": 35
      },
      {
        "text": "Pierna de cerdo",
        "points": 25
      },
      {
        "text": "Rompope",
        "points": 15
      },
      {
        "text": "Queque navideño",
        "points": 10
      },
      {
        "text": "Ensalada rusa",
        "points": 8
      },
      {
        "text": "Arroz",
        "points": 7
      }
    ]
  }
]
```

The example scores are illustrative and do not
represent actual survey results.

The production questions file must contain enough
questions to complete all configured rounds.

### 9.5. Question Properties

| Property | Type | Description |
|---|---|---|
| id | string | Unique question identifier |
| question | string | Question text |
| answers | Answer[] | Accepted answers |

### 9.6. Answer Properties

| Property | Type | Description |
|---|---|---|
| text | string | Answer text |
| points | number | Answer score |

### 9.7. Question Ordering

- Questions are used in the order defined in the file.
- One question is used per round.
- Questions must not repeat during a game.
- Extra questions are not used automatically.
- Answers are sorted by points in descending order.
- Equal scores preserve the original answer order.

### 9.8. Automatic File Loading

When the server starts, it must automatically look for:

```text
config/config.json
config/questions.json
```

If both files exist and are valid, they must be loaded
without requiring manual user interaction.

The administrator only needs to confirm and start
the game.

| Scenario | Expected behavior |
|---|---|
| Both files exist and are valid | Load automatically |
| config.json is missing | Request configuration file |
| questions.json is missing | Request questions file |
| Both files are missing | Request both files |
| A file contains invalid JSON | Display validation error |
| A file has an invalid schema | Display validation error |
| A replacement is uploaded | Validate and use replacement |
| Files are modified on disk | Reload on server restart |

### 9.9. Manual File Loading

The administrator must be able to:

- Select a configuration JSON file.
- Select a questions JSON file.
- Replace either file independently.
- Review validation errors.
- Review the loaded configuration.
- Start a game using manually loaded files.

Manually loaded files must not overwrite the original
files inside the config directory.

### 9.10. Configuration Validation

Validation must be implemented using Zod.

Configuration validation rules:

- Game title must not be empty.
- Exactly two teams must be defined.
- Team IDs must be unique.
- Team names must not be empty.
- At least one round must be configured.
- Multipliers must be positive integers.
- maxStrikes must be a positive integer.
- Boolean properties must contain valid boolean values.
- There must be enough questions for all rounds.

Question validation rules:

- Question IDs must be unique.
- Question text must not be empty.
- Each question must have at least one answer.
- Answer text must not be empty.
- Duplicate answers are not allowed.
- Answer points must be positive integers.
- Total points per question must not exceed 100.
- Total points below 100 generate a warning.

Validation errors must block the start of a game.

Warnings must not block the start of a game.

## 10. User Interfaces

### 10.1. Setup Screen

Route: /setup

Purpose:

Prepare a new game before starting.

Required elements:

- Game title and subtitle.
- Configuration file status.
- Questions file status.
- File upload controls.
- File replacement controls.
- Validation errors.
- Validation warnings.
- Team names.
- Number of rounds.
- Round multipliers.
- Maximum number of errors.
- Number of available questions.
- Start game button.
- Resume saved game button, when applicable.

The start button must remain disabled until all
required files are valid.

### 10.2. Display Screen

Route: /display

Purpose:

Provide a public game board optimized for televisions.

Required elements:

- Game title.
- Game subtitle.
- Team names.
- Team scores.
- Current round number.
- Round multiplier.
- Current question.
- Hidden answer positions.
- Revealed answers.
- Answer points.
- Accumulated round points.
- Strike indicators.
- Active team indicator.
- Steal opportunity indicator.
- Round winner.
- Final game winner.
- Fullscreen control.
- Audio activation control.

Example layout:

```text
+----------------------------------------------------------+
|                  100 LATINOS DIJERON                     |
|                    EDICION NAVIDENA                      |
+----------------------------------------------------------+
|   EQUIPO A          RONDA 3 x2           EQUIPO B        |
|      120                150                  85          |
+----------------------------------------------------------+
|                                                          |
|     Que no puede faltar en una cena navidena?            |
|                                                          |
|     1. TAMALES           35    4. ---------------        |
|     2. PIERNA DE CERDO   25    5. ---------------        |
|     3. ROMPOPE           15    6. ---------------        |
|                                                          |
|                       X  X  _                            |
|                                                          |
|                  TURNO DEL EQUIPO A                      |
+----------------------------------------------------------+
```

The display must be read-only with respect to game
actions.

It must never receive unrevealed answer text or
unrevealed answer scores.

### 10.3. Administrator Screen

Route: /admin

Purpose:

Allow the presenter to control the entire game.

Required elements:

- Current round.
- Round multiplier.
- Current question.
- All accepted answers.
- Answer scores.
- Revealed answer indicators.
- Team names and scores.
- Active team selector.
- Question visibility control.
- Reveal answer buttons.
- Register error button.
- Strike counter.
- Accumulated round points.
- Steal controls.
- Round winner indicator.
- Reveal remaining answers button.
- Next round button.
- Undo button.
- Sound toggle.
- Connection status.
- Reset game button.

Example layout:

```text
+--------------------------------+
| ADMIN          ROUND 3/5 x2    |
+--------------------------------+
| TEAM A: 120    TEAM B: 85      |
| ACTIVE: TEAM A                 |
+--------------------------------+
| Current question               |
| Que no puede faltar...?        |
+--------------------------------+
| Tamales          35  REVEALED  |
| Pierna de cerdo  25  REVEALED  |
| Rompope          15  REVEAL    |
| Queque           10  REVEAL    |
| Ensalada rusa     8  REVEAL    |
| Arroz             7  REVEAL    |
+--------------------------------+
| ROUND POINTS: 120              |
| STRIKES: 2/3                   |
+--------------------------------+
|        REGISTER ERROR          |
+--------------------------------+
| UNDO             NEXT ROUND   |
+--------------------------------+
```

The administrator interface must be optimized
for mobile devices.

## 11. Functional Requirements

### 11.1. Configuration

| ID | Requirement | Priority |
|---|---|---|
| RF-001 | Detect default JSON files | P0 |
| RF-002 | Automatically load default files | P0 |
| RF-003 | Upload configuration manually | P0 |
| RF-004 | Upload questions manually | P0 |
| RF-005 | Replace files independently | P0 |
| RF-006 | Validate JSON schemas | P0 |
| RF-007 | Display validation errors | P0 |
| RF-008 | Display configuration summary | P0 |
| RF-009 | Block invalid game initialization | P0 |
| RF-010 | Start game with valid configuration | P0 |

### 11.2. Presentation

| ID | Requirement | Priority |
|---|---|---|
| RF-011 | Display game title and subtitle | P0 |
| RF-012 | Display team names | P0 |
| RF-013 | Display team scores | P0 |
| RF-014 | Display round number | P0 |
| RF-015 | Display round multiplier | P0 |
| RF-016 | Display or hide current question | P0 |
| RF-017 | Display hidden answer positions | P0 |
| RF-018 | Display revealed answers | P0 |
| RF-019 | Display revealed answer points | P0 |
| RF-020 | Display accumulated round points | P0 |
| RF-021 | Display strike indicators | P0 |
| RF-022 | Display active team | P0 |
| RF-023 | Display steal opportunity | P0 |
| RF-024 | Display round winner | P0 |
| RF-025 | Display game winner or tie | P0 |
| RF-026 | Support fullscreen mode | P0 |
| RF-027 | Play sound effects | P1 |
| RF-028 | Display animations | P1 |

### 11.3. Administration

| ID | Requirement | Priority |
|---|---|---|
| RF-029 | View all answers and scores | P0 |
| RF-030 | Select active team | P0 |
| RF-031 | Show or hide question | P0 |
| RF-032 | Reveal individual answers | P0 |
| RF-033 | Register incorrect answers | P0 |
| RF-034 | Manage successful steal | P0 |
| RF-035 | Manage failed steal | P0 |
| RF-036 | Finalize round through game rules | P0 |
| RF-037 | Reveal remaining answers | P0 |
| RF-038 | Advance to next round | P0 |
| RF-039 | Undo last game action | P0 |
| RF-040 | Enable or disable sounds | P1 |
| RF-041 | Reset game with confirmation | P0 |
| RF-042 | Display connection status | P0 |
| RF-043 | Resume saved game | P0 |

### 11.4. Synchronization and Persistence

| ID | Requirement | Priority |
|---|---|---|
| RF-044 | Synchronize clients in real time | P0 |
| RF-045 | Persist state after valid actions | P0 |
| RF-046 | Restore state after reconnection | P0 |
| RF-047 | Restore state after page reload | P0 |
| RF-048 | Restore state after server restart | P0 |
| RF-049 | Separate public and private states | P0 |
| RF-050 | Reject invalid game actions | P0 |

## 12. Game Flow

### 12.1. Game Initialization

1. Server starts.
2. Default JSON files are detected.
3. Files are loaded and validated.
4. Administrator opens setup.
5. Administrator confirms configuration.
6. Administrator starts game.
7. Both team scores are initialized to zero.
8. First round is prepared.
9. Display receives initial game state.

### 12.2. Face-Off

The initial confrontation is performed verbally.

The application does not implement electronic buzzers.

1. Administrator shows the question.
2. Participants provide their answers.
3. Administrator reveals correct answers.
4. Administrator selects the team that wins control.
5. The round becomes active.

Answers revealed during the face-off contribute
to accumulated round points.

The presenter manually determines which team
wins control of the round.

### 12.3. Active Round

1. Active team provides answers.
2. Administrator evaluates answers manually.
3. Correct answers are revealed.
4. Incorrect answers generate strikes.
5. Revealed answer points accumulate.
6. The system evaluates round completion.

If all answers are revealed, the active team wins
the round automatically.

If the maximum number of strikes is reached,
the game enters the steal state.

### 12.4. Steal

The opposing team has one opportunity to steal.

Successful steal:

1. Opposing team provides a valid hidden answer.
2. Administrator selects that answer.
3. The answer is revealed.
4. Opposing team wins the round.
5. Points are calculated and assigned.

Failed steal:

1. Opposing team provides an invalid answer.
2. Administrator registers failed steal.
3. Original team wins the round.
4. Accumulated points are assigned.

### 12.5. Round Completion

1. Determine round winner.
2. Calculate final round points.
3. Apply round multiplier.
4. Assign points to winning team.
5. Display round winner.
6. Allow administrator to reveal remaining answers.
7. Advance to next round.

Revealing remaining answers must not affect
the final score.

### 12.6. Game Completion

After the last round is completed:

1. Final scores are calculated.
2. Team with highest score is identified.
3. Winner is displayed.
4. If scores are equal, display a tie.
5. Administrator may restart the game.

No automatic tie-breaker is implemented.

## 13. Game State Machine

```mermaid
stateDiagram-v2
    [*] --> SETUP
    SETUP --> FACE_OFF: Start game
    FACE_OFF --> ROUND_ACTIVE: Select active team
    ROUND_ACTIVE --> STEAL_PENDING: Maximum strikes
    ROUND_ACTIVE --> ROUND_COMPLETED: All answers revealed
    STEAL_PENDING --> ROUND_COMPLETED: Successful steal
    STEAL_PENDING --> ROUND_COMPLETED: Failed steal
    ROUND_COMPLETED --> FACE_OFF: Next round
    ROUND_COMPLETED --> GAME_COMPLETED: Finish last round
    GAME_COMPLETED --> FACE_OFF: Reset game
```

### 13.1. States

| State | Description |
|---|---|
| SETUP | Waiting for valid configuration |
| FACE_OFF | Waiting for active team selection |
| ROUND_ACTIVE | Active team answering |
| STEAL_PENDING | Opposing team attempting steal |
| ROUND_COMPLETED | Round points assigned |
| GAME_COMPLETED | Final results available |

### 13.2. Allowed Actions

| State | Allowed actions |
|---|---|
| SETUP | Load files, start, resume |
| FACE_OFF | Show question, reveal answer, select team |
| ROUND_ACTIVE | Reveal answer, register strike |
| STEAL_PENDING | Successful steal, failed steal |
| ROUND_COMPLETED | Reveal remaining answers, advance |
| GAME_COMPLETED | Reset game |

Undo, reset confirmation and sound controls are
cross-state actions where applicable.

If all answers are revealed during the face-off,
the server must wait for the active team selection
before assigning the round points.

Invalid state transitions must be rejected.

## 14. Business Rules

| ID | Rule |
|---|---|
| BR-001 | Exactly two teams participate |
| BR-002 | Both teams start with zero points |
| BR-003 | Each round uses a different question |
| BR-004 | Answers can award points only once |
| BR-005 | Incorrect answers do not subtract points |
| BR-006 | Strikes reset at the start of each round |
| BR-007 | Maximum strikes activate the steal state |
| BR-008 | Opposing team has one steal opportunity |
| BR-009 | Successful steal awards the round to the opposing team |
| BR-010 | Failed steal awards the round to the original team |
| BR-011 | Steal answer points depend on configuration |
| BR-012 | Only one team receives points per round |
| BR-013 | Round multiplier is applied exactly once |
| BR-014 | Post-round reveals do not award points |
| BR-015 | Completed rounds cannot award points again |
| BR-016 | A round must finish before advancing |
| BR-017 | Configuration cannot change during a game |
| BR-018 | Undo restores the previous complete state |
| BR-019 | Highest total score wins the game |
| BR-020 | Equal final scores produce a tie |
| BR-021 | Reset preserves loaded configuration |
| BR-022 | Original configuration files remain unchanged |
| BR-023 | Face-off answers contribute to round points |
| BR-024 | Answers are validated manually |
| BR-025 | Duplicate answer reveals do not award points |

## 15. Scoring System

### 15.1. Base Round Points

```text
baseRoundPoints = sum(points of valid scoring answers)
```

### 15.2. Successful Steal

If includeStealAnswerPoints is true:

```text
finalRoundPoints =
  (baseRoundPoints + stealAnswerPoints) * multiplier
```

Otherwise:

```text
finalRoundPoints =
  baseRoundPoints * multiplier
```

The opposing team receives finalRoundPoints.

### 15.3. Failed Steal

```text
finalRoundPoints =
  baseRoundPoints * multiplier
```

The original team receives finalRoundPoints.

### 15.4. All Answers Revealed

```text
finalRoundPoints =
  baseRoundPoints * multiplier
```

The active team receives finalRoundPoints.

### 15.5. Scoring Example

Initial accumulated points: 75.

Steal answer points: 10.

| Scenario | x1 | x2 | x3 |
|---|---:|---:|---:|
| Successful steal including answer | 85 | 170 | 255 |
| Successful steal excluding answer | 75 | 150 | 225 |
| Failed steal | 75 | 150 | 225 |

### 15.6. Scoring Constraints

- Points are assigned only once per round.
- Multipliers are applied only once.
- Remaining answers revealed after completion
  must not modify the score.
- Team scores must never become negative.
- The server performs all score calculations.
- Clients display server-provided scores.
- Undo must reverse any score assignment caused
  by the action being undone.

## 16. Data Model

### 16.1. Shared Types

```typescript
export interface TeamConfig {
  id: string;
  name: string;
}

export interface GameConfig {
  title: string;
  subtitle: string;
  teams: [TeamConfig, TeamConfig];
  roundMultipliers: number[];
  maxStrikes: number;
  includeStealAnswerPoints: boolean;
  soundsEnabled: boolean;
}

export interface Answer {
  text: string;
  points: number;
}

export interface Question {
  id: string;
  question: string;
  answers: Answer[];
}

export interface Team extends TeamConfig {
  score: number;
}

export type GameStatus =
  | "SETUP"
  | "FACE_OFF"
  | "ROUND_ACTIVE"
  | "STEAL_PENDING"
  | "ROUND_COMPLETED"
  | "GAME_COMPLETED";
```

### 16.2. Round State

```typescript
export interface RoundState {
  roundIndex: number;
  questionId: string;
  questionVisible: boolean;
  activeTeamId: string | null;
  strikes: number;
  multiplier: number;
  revealedAnswerIndexes: number[];
  scoringAnswerIndexes: number[];
  basePoints: number;
  awardedPoints: number;
  winnerTeamId: string | null;
}
```

scoringAnswerIndexes identifies the answers that
contribute to the round score.

revealedAnswerIndexes includes both scoring answers
and answers revealed after round completion.

### 16.3. Game State

```typescript
export interface GameState {
  status: GameStatus;
  config: GameConfig;
  questions: Question[];
  teams: [Team, Team];
  currentRound: RoundState | null;
  soundsEnabled: boolean;
  revision: number;
}
```

### 16.4. Public Answer

```typescript
export type PublicAnswer =
  | {
      position: number;
      revealed: false;
    }
  | {
      position: number;
      revealed: true;
      text: string;
      points: number;
    };
```

### 16.5. Public Game State

```typescript
export interface PublicGameState {
  status: GameStatus;
  title: string;
  subtitle: string;
  teams: [Team, Team];
  roundNumber: number | null;
  totalRounds: number;
  multiplier: number | null;
  question: string | null;
  answers: PublicAnswer[];
  strikes: number;
  maxStrikes: number;
  roundPoints: number;
  activeTeamId: string | null;
  stealTeamId: string | null;
  roundWinnerId: string | null;
  gameWinnerId: string | null;
  isTie: boolean;
  soundsEnabled: boolean;
  revision: number;
}
```

The public state must not contain:

- Hidden answers.
- Hidden answer scores.
- Future questions.
- Full questions file.
- Internal action history.
- Private configuration details.

The question text must be null when the
administrator has not revealed the question.

## 17. Game Engine

The Game Engine must be implemented as an
independent TypeScript module.

It must not depend on:

- React.
- Express.
- Socket.IO.
- Browser APIs.
- File system APIs.

Responsibilities:

- Initialize game state.
- Validate state transitions.
- Select active team.
- Reveal answers.
- Register strikes.
- Determine steal opportunities.
- Resolve steals.
- Calculate points.
- Complete rounds.
- Advance rounds.
- Determine game winner.
- Restore previous state.
- Reset game.

Recommended structure:

```text
server/src/engine/
├── gameEngine.ts
├── gameReducer.ts
├── gameActions.ts
├── gameRules.ts
├── scoring.ts
├── stateMachine.ts
└── publicState.ts
```

### 17.1. Action Processing

```mermaid
flowchart TD
    ACTION[Administrator action]
    VALIDATE[Validate action]
    ENGINE[Execute Game Engine]
    SAVE[Persist state]
    BROADCAST[Broadcast state]
    ERROR[Return error]

    ACTION --> VALIDATE
    VALIDATE -->|Valid| ENGINE
    VALIDATE -->|Invalid| ERROR
    ENGINE --> SAVE
    SAVE --> BROADCAST
```

Actions must be processed sequentially to prevent
race conditions and duplicate score assignments.

A failed action must not modify the current state.

## 18. Real-Time Communication

Socket.IO will be used for real-time synchronization.

### 18.1. Client Roles

Supported client roles:

- admin
- display

The setup screen may use the administrator role.

The server must distinguish between administrator
and display connections.

Display connections must not be allowed to execute
game actions.

Because authentication is outside the MVP scope,
client roles are not a security boundary against
malicious devices on the local network.

### 18.2. Client-to-Server Events

| Event | Purpose |
|---|---|
| game:join | Register client role |
| game:start | Start game |
| game:resume | Resume saved game |
| game:reset | Reset game |
| game:undo | Undo previous action |
| game:setSound | Toggle sound effects |
| round:setTeam | Select active team |
| round:showQuestion | Change question visibility |
| round:revealAnswer | Reveal correct answer |
| round:addStrike | Register incorrect answer |
| round:stealSuccess | Resolve successful steal |
| round:stealFailure | Resolve failed steal |
| round:revealRemaining | Reveal remaining answers |
| round:next | Advance round or finish game |

### 18.3. Server-to-Client Events

| Event | Purpose |
|---|---|
| game:adminState | Complete administrator state |
| game:publicState | Filtered public state |
| game:effect | Sound or animation event |
| game:error | Action or validation error |

### 18.4. Example Event Payloads

```typescript
interface SetTeamPayload {
  teamId: string;
  expectedRevision: number;
}

interface RevealAnswerPayload {
  answerIndex: number;
  expectedRevision: number;
}

interface StealSuccessPayload {
  answerIndex: number;
  expectedRevision: number;
}

interface ShowQuestionPayload {
  visible: boolean;
  expectedRevision: number;
}

interface SetSoundPayload {
  enabled: boolean;
}
```

State-changing actions should include the expected
state revision to prevent stale or duplicated actions.

### 18.5. Synchronization Rules

- Every valid game action updates server state.
- Updated state is broadcast to connected clients.
- Administrator receives complete state.
- Display receives filtered public state.
- Reconnecting clients receive a complete snapshot.
- Clients must not depend exclusively on incremental
  events to reconstruct the game.
- Sound effects must not replay after reconnection.
- Invalid actions return descriptive errors.
- Disconnected administrators must not queue
  game-changing actions for automatic replay.

## 19. HTTP API

HTTP endpoints will handle configuration management.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server health |
| GET | /api/setup/status | Loaded file status |
| POST | /api/setup/config | Upload configuration JSON |
| POST | /api/setup/questions | Upload questions JSON |

Uploaded JSON files may be parsed by the setup
client and submitted as JSON request bodies.

The server must perform independent validation.

Configuration changes must be rejected while
a game is active.

The config and data directories must not be
exposed as public static directories.

## 20. Persistence

### 20.1. State File

File: data/game-state.json

The server automatically creates this file.

The file must contain:

- Current game state.
- Configuration snapshot.
- Questions snapshot.
- Team scores.
- Current round.
- Revealed answers.
- Scoring answers.
- Current strikes.
- Active team.
- Round winner.
- Action history.
- State revision.

### 20.2. Persistence Rules

- Save after every valid game action.
- Save after undo.
- Save after reset.
- Preserve the configuration used by the active game.
- Preserve manually uploaded configuration.
- Do not modify original configuration files.
- Use atomic file replacement to reduce corruption risk.
- Do not broadcast an accepted state until it is saved.
- Report persistence failures to the administrator.

### 20.3. Recovery

When the server starts:

1. Load default configuration files.
2. Check for an existing saved game.
3. Validate the saved state.
4. Offer the administrator the option to resume.
5. Allow starting a new game instead.

If the saved game is invalid:

- Display a recovery warning.
- Do not resume the invalid state.
- Allow the administrator to start a new game.

A resumed game must use its saved configuration
and questions rather than newly modified defaults.

### 20.4. Undo

The server maintains a history of previous states
for the current game.

Undo must restore:

- Game status.
- Team scores.
- Current round.
- Active team.
- Revealed answers.
- Scoring answers.
- Strikes.
- Round points.
- Round winner.
- Game winner.

Undo must support reversing:

- Answer reveal.
- Strike registration.
- Active team selection.
- Question visibility change.
- Successful steal.
- Failed steal.
- Round completion.
- Remaining answer reveal.
- Round advancement.

Automatically triggered round completion is part
of the action that caused it.

Undoing that action must also reverse the completion
and any points assigned.

Undo must not replay sound effects.

Resetting the game clears the previous action history.

The state revision must continue increasing even
when a previous game state is restored.

## 21. UI and Visual Design

### 21.1. Design Direction

The presentation should be inspired by television
game shows with a Christmas theme.

Design characteristics:

- Dark green background.
- Gold accents.
- Red error indicators.
- Large typography.
- High contrast.
- Clear scoreboard.
- Simple answer cards.
- Minimal decorative elements.
- Short animations.

### 21.2. Color Palette

| Color | Hex | Purpose |
|---|---|---|
| Dark Green | #102D24 | Main background |
| Green | #245541 | Answer cards |
| Gold | #E9CC83 | Titles and points |
| Red | #B83232 | Incorrect answers |
| White | #FFFFFF | Primary text |

### 21.3. Presentation Design

- Optimize for 16:9 screens.
- Optimize for 1920x1080 resolution.
- Support fullscreen mode.
- Avoid horizontal scrolling.
- Avoid vertical scrolling during normal gameplay.
- Use large readable text.
- Maintain visible team scores.
- Maintain visible round points.
- Clearly distinguish hidden and revealed answers.
- Clearly identify the active team.
- Adapt the answer layout to the number of answers.
- Display errors using large red X indicators.

### 21.4. Administrator Design

- Mobile-first layout.
- Large touch targets.
- Clear button labels.
- Minimal navigation.
- Primary actions accessible with one touch.
- Distinguish revealed and hidden answers.
- Disable invalid actions.
- Show connection status.
- Confirm destructive actions.
- Keep controls usable in portrait orientation.

### 21.5. Animations

P1 animations:

- Answer reveal.
- Strike appearance.
- Score update.
- Steal notification.
- Round completion.
- Game winner celebration.

Animations must not block game controls.

Reduced-motion browser preferences should be
respected.

## 22. Sound Effects

The application should support basic sound effects.

| Action | Sound |
|---|---|
| Correct answer | Positive bell |
| Incorrect answer | Error buzzer |
| Steal opportunity | Short alert |
| Round completed | Celebration |
| Game completed | Fanfare |

Requirements:

- Sounds are played on the presentation only.
- Sounds can be enabled or disabled.
- Sounds must not require Internet.
- Sounds must not replay after reconnection.
- Undo must not replay previous sounds.
- Browser autoplay restrictions must be handled.
- Display must provide an audio activation control.

Sound effects may be generated using Web Audio API
or stored as local audio assets.

## 23. Non-Functional Requirements

| ID | Category | Requirement |
|---|---|---|
| NFR-001 | Connectivity | Operate over local network |
| NFR-002 | Availability | No Internet required at runtime |
| NFR-003 | Performance | Target updates below 500 ms on LAN |
| NFR-004 | Responsive | Mobile-friendly administrator |
| NFR-005 | Display | Optimize for 16:9 and 1080p |
| NFR-006 | Persistence | Recover saved game state |
| NFR-007 | Reconnection | Automatically reconnect clients |
| NFR-008 | Privacy | Never expose hidden answers in public state |
| NFR-009 | Integrity | Prevent duplicate scoring |
| NFR-010 | Usability | Frequent actions require one touch |
| NFR-011 | Portability | Support macOS, Windows and Linux |
| NFR-012 | Maintainability | Separate business logic from UI |
| NFR-013 | Resources | Host all runtime assets locally |
| NFR-014 | Compatibility | Support modern Chrome, Safari and Edge |
| NFR-015 | Accessibility | Readable text and sufficient contrast |
| NFR-016 | Reliability | Reject invalid state transitions |
| NFR-017 | Simplicity | No external database required |

## 24. Security and Privacy

The MVP is intended for trusted local networks.

Requirements:

- Do not expose the application to the public Internet.
- Do not expose configuration directories.
- Do not expose persistence directories.
- Validate all incoming game actions.
- Validate all uploaded JSON files.
- Reject unsupported file content.
- Limit upload request sizes.
- Render question and answer text as plain text.
- Do not execute content from JSON files.
- Filter all public game state payloads.
- Reject game actions from display-role connections.

Authentication is outside the MVP scope.

Known limitation:

Any device connected to the local network could
potentially access the administrator interface
and control the game.

The application must not be considered suitable
for public or untrusted networks.

## 25. Development Scripts

The root package.json must provide the following
scripts:

| Command | Purpose |
|---|---|
| npm install | Install dependencies |
| npm run dev | Start frontend and backend development |
| npm run build | Build frontend and backend |
| npm start | Start production server |
| npm test | Run unit tests |
| npm run test:e2e | Run end-to-end tests |
| npm run typecheck | Validate TypeScript types |

Development mode:

- Vite serves the frontend.
- tsx runs the backend.
- concurrently runs both processes.
- Vite proxies API and Socket.IO requests to backend.

Production mode:

- Frontend is compiled using Vite.
- Backend is compiled using TypeScript.
- Express serves the compiled frontend.
- Express handles API requests.
- Socket.IO shares the HTTP server.
- A single port is exposed.

## 26. Local Deployment

### 26.1. Installation

```bash
npm install
```

### 26.2. Development

```bash
npm run dev
```

### 26.3. Production Build

```bash
npm run build
```

### 26.4. Start Application

```bash
npm start
```

### 26.5. Server Configuration

Default host:

```text
0.0.0.0
```

Default port:

```text
3000
```

The port may be overridden through an environment
variable.

The server must print available local network
addresses when it starts.

Example:

```text
100 Latinos Dijeron

Server running on port 3000

Local:
http://localhost:3000

Network:
http://192.168.1.100:3000

Setup:
http://192.168.1.100:3000/setup

Administrator:
http://192.168.1.100:3000/admin

Presentation:
http://192.168.1.100:3000/display
```

The IP address shown above is illustrative.

### 26.6. Usage

1. Connect computer and phone to the same network.
2. Start the application on the computer.
3. Open /display on the computer connected to the TV.
4. Enable fullscreen mode.
5. Activate presentation audio if required.
6. Open /admin or /setup on the phone.
7. Confirm loaded configuration.
8. Start the game.

The local firewall must allow connections to the
configured server port.

The Wi-Fi network must allow communication between
connected devices.

Internet is required for initial dependency
installation unless dependencies are already available.

Internet is not required during normal gameplay.

## 27. Testing Strategy

### 27.1. Unit Testing

Use Vitest.

Test the following:

- Configuration validation.
- Questions validation.
- Question ordering.
- Answer ordering.
- Game initialization.
- Active team selection.
- Answer reveal.
- Duplicate answer prevention.
- Strike registration.
- Maximum strikes.
- Successful steal.
- Failed steal.
- Steal answer points enabled.
- Steal answer points disabled.
- Round multipliers.
- Automatic round completion.
- Round advancement.
- Game completion.
- Tie detection.
- Undo.
- Reset.
- Public state filtering.
- Invalid state transitions.
- Stale action rejection.

### 27.2. End-to-End Testing

Use Playwright.

Tests must simulate separate administrator
and presentation browser contexts.

Test scenarios:

- Load default files.
- Upload replacement configuration.
- Upload replacement questions.
- Reject invalid JSON.
- Start game.
- Reveal answer from administrator.
- Verify presentation update.
- Register errors.
- Trigger steal.
- Resolve successful steal.
- Resolve failed steal.
- Advance rounds.
- Complete game.
- Reload presentation.
- Reconnect administrator.
- Resume saved game.
- Reset game.
- Verify hidden answers are not exposed.

### 27.3. Manual Testing

Test with:

- Desktop computer.
- Mobile phone.
- Television or external monitor.
- Local Wi-Fi network.
- Internet connection disabled.
- Browser fullscreen mode.
- Browser audio restrictions.

## 28. Acceptance Criteria

| ID | Scenario | Expected Result |
|---|---|---|
| AC-001 | Both default files are valid | Automatically load files |
| AC-002 | One default file is missing | Request missing file |
| AC-003 | Both files are missing | Request both files |
| AC-004 | Invalid JSON uploaded | Display error |
| AC-005 | Invalid configuration | Block game start |
| AC-006 | Insufficient questions | Block game start |
| AC-007 | Start game | Both teams start at zero |
| AC-008 | Select active team | Update both interfaces |
| AC-009 | Reveal answer | Display answer and points |
| AC-010 | Reveal duplicate answer | Do not duplicate points |
| AC-011 | Register incorrect answer | Increment strikes |
| AC-012 | Reach maximum strikes | Activate steal |
| AC-013 | Successful steal | Opposing team receives points |
| AC-014 | Failed steal | Original team receives points |
| AC-015 | Double round | Apply multiplier once |
| AC-016 | Triple round | Apply multiplier once |
| AC-017 | Reveal all answers | Complete round |
| AC-018 | Reveal remaining answers | Do not modify scores |
| AC-019 | Undo score assignment | Restore previous state |
| AC-020 | Advance round | Reset round points and strikes |
| AC-021 | Reload display | Restore current state |
| AC-022 | Reconnect administrator | Restore current state |
| AC-023 | Restart server | Offer saved game recovery |
| AC-024 | Finish last round | Display winner |
| AC-025 | Equal final scores | Display tie |
| AC-026 | Reset game | Reset scores and preserve configuration |
| AC-027 | Inspect public payload | No hidden answers |
| AC-028 | Disable Internet | Continue playing over LAN |
| AC-029 | Execute invalid action | Reject without modifying state |
| AC-030 | Upload replacement files | Original files remain unchanged |
| AC-031 | Stale action received | Reject and synchronize state |
| AC-032 | Persistence failure | Report error without accepting action |
| AC-033 | Display sends game action | Reject action |
| AC-034 | Undo automatic completion | Restore score and previous round state |

## 29. Implementation Plan

### Phase 1 — Project Setup

- [ ] Initialize repository.
- [ ] Configure React and Vite.
- [ ] Configure TypeScript.
- [ ] Configure Express.
- [ ] Configure development scripts.
- [ ] Configure shared types.
- [ ] Configure testing tools.

### Phase 2 — Game Engine

- [ ] Define game models.
- [ ] Define game actions.
- [ ] Implement state machine.
- [ ] Implement answer reveal.
- [ ] Implement strikes.
- [ ] Implement steal logic.
- [ ] Implement scoring.
- [ ] Implement multipliers.
- [ ] Implement round completion.
- [ ] Implement game completion.
- [ ] Implement undo.
- [ ] Implement reset.
- [ ] Write unit tests.

### Phase 3 — Configuration

- [ ] Define Zod schemas.
- [ ] Implement automatic file loading.
- [ ] Implement manual file loading.
- [ ] Implement configuration validation.
- [ ] Implement question validation.
- [ ] Create default config.json.
- [ ] Create default questions.json.
- [ ] Implement setup API.

### Phase 4 — Backend and Synchronization

- [ ] Configure Socket.IO.
- [ ] Implement client roles.
- [ ] Implement action validation.
- [ ] Implement action processing.
- [ ] Implement public state filtering.
- [ ] Implement state broadcasting.
- [ ] Implement persistence.
- [ ] Implement saved game recovery.
- [ ] Implement reconnection.

### Phase 5 — Frontend

- [ ] Configure React Router.
- [ ] Implement game context.
- [ ] Implement Socket.IO client service.
- [ ] Implement setup screen.
- [ ] Implement administrator screen.
- [ ] Implement presentation screen.
- [ ] Implement fullscreen control.
- [ ] Implement connection indicators.
- [ ] Implement game winner screen.

### Phase 6 — Visual Experience

- [ ] Apply Christmas theme.
- [ ] Implement responsive styles.
- [ ] Optimize presentation for 1080p.
- [ ] Implement answer reveal animations.
- [ ] Implement strike animations.
- [ ] Implement sound effects.
- [ ] Implement winner celebration.

### Phase 7 — Testing and Delivery

- [ ] Complete unit tests.
- [ ] Complete end-to-end tests.
- [ ] Test with multiple devices.
- [ ] Test without Internet.
- [ ] Test saved game recovery.
- [ ] Test scoring and steal scenarios.
- [ ] Prepare Christmas questions.
- [ ] Document installation.
- [ ] Document configuration.
- [ ] Document usage.
- [ ] Verify acceptance criteria.

## 30. Definition of Done

The MVP is considered complete when:

- All P0 requirements are implemented.
- Default JSON files load automatically.
- Manual JSON uploads are supported.
- Invalid configurations are rejected.
- A complete game can be played from start to finish.
- Administrator and display synchronize in real time.
- A phone can control the presentation over Wi-Fi.
- Answers, strikes and steals work correctly.
- Multipliers and scoring work correctly.
- Undo restores the previous game state.
- Saved games can be recovered.
- Hidden answers are not exposed to the display.
- The application works without Internet at runtime.
- New questions can be loaded without modifying code.
- Required unit tests pass.
- Required end-to-end tests pass.
- Installation and usage are documented.

## 31. Architectural Decisions

| Decision | Rationale |
|---|---|
| Single repository | Simplify development |
| Single server | Simplify local deployment |
| Single active game | Reduce complexity |
| Server-owned state | Prevent inconsistencies |
| Framework-independent Game Engine | Improve testability |
| JSON configuration | Simplify customization |
| JSON persistence | Avoid database dependencies |
| Manual answer validation | Maintain presenter control |
| React Context | Avoid unnecessary state libraries |
| CSS Modules | Keep styling lightweight |
| Socket.IO | Simplify real-time synchronization |
| No authentication | Simplify trusted-network usage |
| Fixed Christmas theme | Reduce MVP scope |
| Manual face-off | Avoid electronic buzzer complexity |
| No automatic tie-breaker | Keep game rules simple |

## 32. Expected Outcome

A standalone, reusable and configurable web application
that allows two teams to play 100 Latinos Dijeron
using a public presentation and a private administrator
interface connected through a local network.

The application must prioritize simplicity, reliability,
ease of configuration and a smooth gameplay experience.

The MVP must provide a foundation for future
enhancements without introducing unnecessary
complexity in the initial implementation.
