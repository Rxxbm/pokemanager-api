# 🎮 PokéManager API

![CI Workflow](https://img.shields.io/github/actions/workflow/status/Rxxbm/pokemanager-api/ci.yml?branch=main&label=CI)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-5.x-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![Jest](https://img.shields.io/badge/Tests-Jest%20%2B%20Supertest-C21325?logo=jest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-multi--stage-2496ED?logo=docker&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-3.0-85EA2D?logo=swagger&logoColor=black)
![License](https://img.shields.io/badge/license-ISC-blue)

API RESTful para gerenciamento de Treinadores e Pokémons desenvolvida na disciplina de **Desenvolvimento de APIs Modernas**.

> Universidade Federal Fluminense — Instituto de Ciência e Tecnologia (ICT) — Departamento de Ciência da Computação (RCM)

🔗 **URL de Produção:** https://pokemanager-api.onrender.com _(nome definido no `render.yaml`; confirme a URL após o deploy)_
📖 **Documentação Swagger:** https://pokemanager-api.onrender.com/api/docs
🩺 **Healthcheck:** https://pokemanager-api.onrender.com/health

Treinadores se cadastram, fazem login com **JWT + Refresh Token**, capturam Pokémons com dados reais da
[PokéAPI](https://pokeapi.co) e montam times de até **6** Pokémons. O projeto aplica Clean Architecture, RBAC,
hardening OWASP, testes automatizados, Docker multi-stage e CI/CD.

---

## 📦 Entregas

| Entrega | Tema                                                              | Status |
| ------- | ----------------------------------------------------------------- | ------ |
| 1       | Clean Architecture, repositório In-Memory e contrato REST         | ✅     |
| 2       | PostgreSQL + Prisma, validação Zod e integração com a PokéAPI     | ✅     |
| 3       | Autenticação JWT, autorização RBAC e hardening OWASP              | ✅     |
| 4       | Docker multi-stage, testes (Jest + Supertest), CI/CD e deploy     | ✅     |

Os checklists detalhados de cada entrega estão no [fim deste documento](#-checklists-das-entregas).

---

## 🛠️ Tecnologias Utilizadas

| Categoria               | Ferramenta                                                                 |
| ----------------------- | -------------------------------------------------------------------------- |
| Runtime / Linguagem     | Node.js (v20+) & TypeScript (`strict`, path aliases)                       |
| Framework HTTP          | Express 5 / Clean Architecture                                             |
| Banco de Dados & ORM    | PostgreSQL 16 + Prisma ORM                                                 |
| Validação               | Zod (payloads e variáveis de ambiente)                                     |
| Integração externa      | Fetch API nativa → PokéAPI                                                 |
| Autenticação/Segurança  | JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, `express-rate-limit`       |
| Observabilidade         | Pino + pino-http (logs JSON com *redaction*), healthcheck `/health`        |
| Testes                  | Jest + ts-jest, Supertest, nock (PokéAPI hermética)                        |
| DevOps & Cloud          | Docker, Docker Compose, GitHub Actions, Render                             |
| Qualidade               | ESLint 9 (flat config) + Prettier                                          |
| Documentação            | Swagger UI + OpenAPI 3.0 (escrito à mão em `src/main/config/openapi.ts`)   |

---

## 🚀 Como Executar o Projeto Localmente

### Pré-requisitos

- Docker e Docker Compose instalados.
- Node.js 20+ (apenas para rodar os testes e o modo de desenvolvimento).

```bash
# 1. Clone o repositório
git clone https://github.com/Rxxbm/pokemanager-api.git

# 2. Acesse a pasta
cd pokemanager-api

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Suba a aplicação via Docker (API + PostgreSQL + pgAdmin)
docker compose up -d

# 5. Execute os testes (unitários + integração no banco pokemanager_test)
npm install
npm run test
```

| Serviço  | URL / Porta                                    |
| -------- | ---------------------------------------------- |
| API      | http://localhost:3333/api/v1                   |
| Swagger  | http://localhost:3333/api/docs                 |
| Health   | http://localhost:3333/health                   |
| pgAdmin  | http://localhost:5050                          |
| Postgres | `localhost:${POSTGRES_PORT}` (padrão 5432)     |

Ao subir, o container da API **aplica as migrations** (`prisma migrate deploy`), **cria o ADMIN inicial**
(`SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`, padrão `admin@pokemanager.com` / `admin12345`) e inicia o servidor.

> ℹ️ Treinadores cadastrados antes da Entrega 3 não têm senha e **não conseguem fazer login**. Cadastre-os de novo
> via `/auth/register` ou recrie o banco com `docker compose down -v`.

### Modo de desenvolvimento (hot reload, sem container da API)

```bash
docker compose up -d postgres   # apenas o banco
npx prisma migrate deploy       # aplica as migrations
npm run db:seed                 # cria o ADMIN inicial
npm run dev                     # tsx watch em http://localhost:3333
```

> O `.env` precisa de um `JWT_SECRET` com **no mínimo 32 caracteres**. Sem ele (ou com qualquer variável
> inválida) o servidor **não sobe** e mostra o relatório do Zod (*fail-fast*). Gere um segredo com
> `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### Scripts disponíveis

| Script                     | Descrição                                                                 |
| -------------------------- | ------------------------------------------------------------------------- |
| `npm run dev` / `start`    | Servidor com hot reload (`tsx watch`)                                     |
| `npm run build`            | `prisma generate` + `tsc -p tsconfig.build.json` + `tsc-alias` → `dist/`  |
| `npm run start:prod`       | Executa o build (`node dist/main/server.js`)                              |
| `npm run lint` / `lint:fix`| ESLint em `src/` e `tests/` (`--max-warnings=0`)                           |
| `npm run typecheck`        | `tsc --noEmit` (código + testes)                                          |
| `npm run format`           | Prettier                                                                  |
| `npm run db:migrate`       | `prisma migrate deploy`                                                   |
| `npm run db:seed`          | Cria/promove o ADMIN inicial                                              |
| `npm run test`             | Migra o banco de testes e roda **todas** as suítes                         |
| `npm run test:unit`        | Só testes unitários (sem banco, ~2s)                                      |
| `npm run test:integration` | Só testes de integração/E2E (Supertest + PostgreSQL)                      |
| `npm run test:coverage`    | Todas as suítes com relatório de cobertura (`coverage/`)                  |
| `npm run test:watch`       | Modo interativo                                                           |
| `npm run test:ci`          | Execução da pipeline (`--ci --coverage --runInBand`)                      |

### Variáveis de ambiente

Validadas com Zod em [`src/infrastructure/config/env.ts`](src/infrastructure/config/env.ts). O contrato completo está no
[`.env.example`](.env.example).

| Variável                          | Padrão                      | Descrição                                          |
| --------------------------------- | --------------------------- | -------------------------------------------------- |
| `NODE_ENV`                        | `development`               | `development` \| `test` \| `production`            |
| `PORT`                            | `3333`                      | Porta HTTP                                         |
| `DATABASE_URL`                    | —                           | **Obrigatória.** URL do PostgreSQL                 |
| `JWT_SECRET`                      | —                           | **Obrigatória.** Mínimo de 32 caracteres           |
| `JWT_EXPIRES_IN`                  | `15m`                       | Vida do Access Token                               |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS`   | `7`                         | Vida do Refresh Token                              |
| `FRONTEND_URL`                    | `http://localhost:3000`     | Whitelist do CORS (aceita lista separada por `,`)  |
| `RATE_LIMIT_MAX` / `_WINDOW_MINUTES` | `100` / `15`             | Rate limit global por IP                           |
| `AUTH_RATE_LIMIT_MAX` / `_WINDOW_MINUTES` | `5` / `5`           | Tentativas **falhas** de login/refresh por IP      |
| `TRUST_PROXY`                     | `0`                         | Proxies confiáveis (use `1` no Render)             |
| `POKEAPI_BASE_URL`                | `https://pokeapi.co/api/v2` | URL base da PokéAPI                                |
| `LOG_LEVEL`                       | por ambiente                | `info` (prod), `debug` (dev), `silent` (test)      |
| `SEED_ADMIN_EMAIL` / `_PASSWORD`  | —                           | Conta ADMIN criada pelo seed (opcional)            |

---

## 🏛️ Arquitetura do Projeto

```
src/
├── @types/express/          # Extensão do Request (req.user tipado)
├── domain/                  # [Camada 1] Regras de negócio puras (não conhece Express/Prisma/JWT)
│   ├── entities/            # Pokemon, Trainer (role + senha), Capture (MAX_TEAM_SIZE = 6)
│   ├── errors/              # AppError + Unauthorized/Forbidden/NotFound/Conflict/TeamFull...
│   ├── providers/           # Contratos: IHashProvider, ITokenProvider, IPokeApiGateway
│   └── repositories/        # Contratos: IPokemon/ITrainer/ICapture/ITokenRepository
│
├── application/             # [Camada 2] Casos de uso
│   ├── dtos/                # TrainerDTO (serialização sem senha)
│   └── useCases/            # CreateTrainer, AuthenticateTrainer, RefreshToken, Logout,
│                            # CapturePokemon, ReleasePokemon, UpdateTrainerRole...
│
├── infrastructure/          # [Camada 3] Frameworks e detalhes
│   ├── config/env.ts        # Validação do .env com Zod (fail-fast)
│   ├── database/prisma/     # Repositórios Prisma (inclui refresh tokens + blacklist)
│   ├── observability/       # Logger Pino
│   ├── providers/           # BcryptHashProvider, JwtTokenProvider, FetchPokeApiGateway
│   └── http/                # Controllers, rotas, schemas Zod, middlewares e config (CORS/Helmet)
│
└── main/                    # [Camada 4] Composition root
    ├── app.ts               # Express + middlewares de borda (sem listen → testável)
    ├── server.ts            # listen + graceful shutdown
    ├── config/              # OpenAPI / Swagger
    ├── factories/           # Injeção de dependências
    └── scripts/seedAdmin.ts # Seed do ADMIN inicial

tests/
├── unit/                    # Domínio e casos de uso com dublês em memória (*.spec.ts)
├── integration/             # Rotas HTTP com Supertest + PostgreSQL real (*.test.ts)
├── mocks/                   # InMemory*Repository, FakeHash/FakeToken/FakePokeApi
└── helpers/                 # reset do banco, login, mocks da PokéAPI (nock)
```

```
HTTP → helmet → pino → cors → rate limit → json(10kb) → sanitize → Router
     → ensureAuthenticated → ensureRole → validateRequest (Zod) → Controller → Use Case
     → Interfaces do domínio ← Prisma / bcrypt / JWT / PokéAPI (injetados pelas factories)
```

O domínio depende apenas de **contratos** (DIP). Trocar bcrypt por argon2, Prisma por outro ORM ou o Map em memória
da blacklist por Redis exige apenas uma nova implementação na infraestrutura.

---

## 🔐 Autenticação, Autorização e Segurança (Entrega 3)

### Fluxo de tokens

```
POST /auth/register ──► Treinador (role TRAINER, senha bcrypt)
POST /auth/login    ──► { token (JWT 15 min), refreshToken (UUID, 7 dias) } + cookie HttpOnly
GET  /auth/me       ──► Authorization: Bearer <token>
POST /auth/refresh-token ──► novo par; o refresh usado é queimado (reuso = 401)
POST /auth/logout   ──► JWT vai para a blacklist até expirar + refresh tokens apagados
```

- **Senhas:** `bcryptjs` (10 rounds) atrás da interface `IHashProvider`.
- **JWT:** HS256 com algoritmo fixado na verificação (rejeita `alg: none`), payload só com `sub` e `role`.
- **Refresh Token:** opaco (UUID v4), guardado no banco como **hash SHA-256**, com **rotação**; aceito no corpo ou no
  cookie `HttpOnly; SameSite=Strict` (`Secure` em produção).
- **Revogação:** blacklist em memória com TTL igual ao tempo restante do JWT (`setTimeout().unref()`); em múltiplas
  instâncias, troque por Redis implementando `ITokenRepository`.
- **DTOs:** toda resposta de treinador passa por `toTrainerDTO` (campo a campo): o hash da senha **nunca** sai no JSON.

### RBAC — papéis e permissões

Papéis: `TRAINER` (padrão do cadastro), `GYM_LEADER` e `ADMIN`.

| Recurso                                          | Anônimo | TRAINER        | GYM_LEADER | ADMIN |
| ------------------------------------------------ | :-----: | :------------: | :--------: | :---: |
| `GET` catálogo, Pokédex, time de um treinador    | ✅      | ✅             | ✅         | ✅    |
| `POST /auth/register`, `/login`, `/refresh-token`| ✅      | ✅             | ✅         | ✅    |
| `/auth/me`, `/auth/logout`, `/me/team/*`         | ❌ 401  | ✅             | ✅         | ✅    |
| `DELETE /me/team/:captureId`                     | ❌ 401  | só o dono      | só o dono  | ✅ qualquer |
| `GET /trainers/:id`                              | ❌ 401  | ✅             | ✅         | ✅    |
| `PUT /trainers/:id`, `POST /trainers/:trainerId/captures` | ❌ 401 | só o próprio | só o próprio | ✅ |
| `GET /trainers` (lista com e-mails)              | ❌ 401  | ❌ 403         | ✅         | ✅    |
| `POST/PUT/PATCH/DELETE /pokemons`                | ❌ 401  | ❌ 403         | ✅         | ✅    |
| `PATCH /trainers/:id/role`                       | ❌ 401  | ❌ 403         | ✅ ¹       | ✅    |

¹ Para evitar escalonamento de privilégio, só um `ADMIN` concede ou revoga o papel `ADMIN`. O novo papel passa a
valer no próximo login/refresh do treinador (o refresh relê o papel do banco).

### Hardening OWASP de borda

| Camada                 | Implementação                                                                          | OWASP API Top 10 |
| ---------------------- | -------------------------------------------------------------------------------------- | ---------------- |
| Headers                | Helmet: HSTS, `nosniff`, `X-Frame-Options: DENY`, CSP compatível com o Swagger, sem `X-Powered-By` | API8 |
| CORS                   | Whitelist via `FRONTEND_URL` (origem não listada → 403)                                | API8             |
| Rate limiting          | Global (100 req / 15 min / IP) + estrito em login/refresh (5 falhas / 5 min / IP) → 429 | API4            |
| Tamanho do payload     | `express.json({ limit: '10kb' })` → 413                                                 | API4             |
| Sanitização            | Remove tags/`javascript:`/`on*=` (XSS) e neutraliza chaves `$`/`.` (NoSQL injection) em body, query e params | API8 |
| Validação              | Zod em todas as rotas; campos extras (ex: `role`) descartados                          | API3 / API6      |
| Autorização por objeto | `ensureOwnerOrRole` e regra de dono no `ReleasePokemonUseCase`                         | API1 (BOLA)      |
| Autorização por função | `ensureRole([...])`                                                                     | API5 (BFLA)      |
| Erros                  | Middleware global: nunca vaza stack trace; logs estruturados no servidor               | API8             |
| Configuração           | `.env` validado com Zod no boot (fail-fast, `JWT_SECRET` ≥ 32 chars)                    | API8             |

> A sanitização é própria (`sanitizeRequest.ts`) em vez do `express-mongo-sanitize`: no Express 5 o `req.query` é
> um getter e o pacote quebra ao tentar reatribuí-lo. O campo `password` não é alterado pela assepsia.

---

## 📖 Endpoints

A documentação interativa completa está em **`/api/docs`** (clique em **Authorize** 🔓 e cole o `token` do login).

| Método   | Endpoint                                 | Acesso              | Descrição                                          |
| -------- | ---------------------------------------- | ------------------- | -------------------------------------------------- |
| `GET`    | `/health`                                | público             | Healthcheck (API + PostgreSQL)                     |
| `POST`   | `/api/v1/auth/register`                  | público             | Cadastro de treinador com senha criptografada      |
| `POST`   | `/api/v1/auth/login`                     | público (rate limit)| Emite JWT Bearer Token + Refresh Token             |
| `POST`   | `/api/v1/auth/refresh-token`             | público (rate limit)| Renova os tokens (rotação)                         |
| `POST`   | `/api/v1/auth/logout`                    | 🔒                  | Revoga o token atual                               |
| `GET`    | `/api/v1/auth/me`                        | 🔒                  | Perfil do treinador logado                         |
| `GET`    | `/api/v1/me/team`                        | 🔒                  | Meu time ativo                                     |
| `POST`   | `/api/v1/me/team/catch`                  | 🔒                  | Captura (ID do treinador vem do JWT)               |
| `DELETE` | `/api/v1/me/team/:captureId`             | 🔒 dono / ADMIN     | Solta um Pokémon                                   |
| `PATCH`  | `/api/v1/trainers/:id/role`              | 🔒 GYM_LEADER/ADMIN | Altera o papel de acesso                           |
| `POST`   | `/api/v1/trainers`                       | público             | Alias do register (compatibilidade Entrega 2)      |
| `GET`    | `/api/v1/trainers`                       | 🔒 GYM_LEADER/ADMIN | Lista treinadores                                  |
| `GET`    | `/api/v1/trainers/:id`                   | 🔒                  | Busca treinador                                    |
| `PUT`    | `/api/v1/trainers/:id`                   | 🔒 próprio / ADMIN  | Atualiza perfil                                    |
| `POST`   | `/api/v1/trainers/:trainerId/captures`   | 🔒 próprio / ADMIN  | Captura (Entrega 2)                                |
| `GET`    | `/api/v1/trainers/:trainerId/team`       | público             | Time ativo de um treinador                         |
| `GET`    | `/api/v1/pokedex/search?name=pikachu`    | público             | Consulta direta à PokéAPI                          |
| `GET`    | `/api/v1/pokemons`                       | público             | Catálogo (`?type=&minLevel=&maxLevel=`)            |
| `GET`    | `/api/v1/pokemons/search?name=`          | público             | Busca parcial por nome                             |
| `GET`    | `/api/v1/pokemons/count`                 | público             | Total do catálogo                                  |
| `GET`    | `/api/v1/pokemons/:id`                   | público             | Busca por ID                                       |
| `POST`   | `/api/v1/pokemons`                       | 🔒 GYM_LEADER/ADMIN | Cadastra no catálogo                               |
| `PUT`    | `/api/v1/pokemons/:id`                   | 🔒 GYM_LEADER/ADMIN | Atualiza                                           |
| `PATCH`  | `/api/v1/pokemons/:id/level`             | 🔒 GYM_LEADER/ADMIN | Atualiza o nível (1–100)                           |
| `DELETE` | `/api/v1/pokemons/:id`                   | 🔒 GYM_LEADER/ADMIN | Remove do catálogo                                 |

**Regra de negócio central:** no máximo **6** Pokémons no time ativo (`MAX_TEAM_SIZE`). A 7ª captura retorna `422`
(`TeamFullError`) e a regra é validada **antes** de chamar a PokéAPI. Soltar um Pokémon o marca como inativo
(histórico preservado) e libera a vaga.

### 🧪 Exemplos (cURL)

```bash
API=http://localhost:3333/api/v1

# Cadastro (o "role" enviado é ignorado: sempre TRAINER)
curl -X POST $API/auth/register -H 'Content-Type: application/json' \
  -d '{"name":"Ash Ketchum","email":"ash@kanto.com","city":"Pallet Town","password":"pikachu123"}'

# Login → guarde o token
TOKEN=$(curl -s -X POST $API/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"ash@kanto.com","password":"pikachu123"}' | jq -r .data.token)

# Captura com o ID extraído do JWT
curl -X POST $API/me/team/catch -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"pokemonName":"pikachu"}'

# Meu time / soltar um Pokémon
curl $API/me/team -H "Authorization: Bearer $TOKEN"
curl -X DELETE $API/me/team/<captureId> -H "Authorization: Bearer $TOKEN"

# Promoção (com o token do ADMIN do seed)
curl -X PATCH $API/trainers/<trainerId>/role -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H 'Content-Type: application/json' -d '{"role":"GYM_LEADER"}'

# Renovação e logout
curl -X POST $API/auth/refresh-token -H 'Content-Type: application/json' -d '{"refreshToken":"<uuid>"}'
curl -X POST $API/auth/logout -H "Authorization: Bearer $TOKEN"
```

### 🛡️ Padronização de erros

Todas as falhas passam pelo middleware global e seguem o mesmo formato:

```json
{
  "status": "error",
  "statusCode": 422,
  "message": "O treinador já possui 6 Pokémons no time ativo. Não é possível capturar mais.",
  "details": { "maxTeamSize": 6 }
}
```

| Código | Quando ocorre                                                                 |
| ------ | ----------------------------------------------------------------------------- |
| `400`  | Dados inválidos (Zod, com `details` por campo) ou JSON malformado             |
| `401`  | Token ausente, inválido, expirado ou revogado; credenciais inválidas          |
| `403`  | Papel sem permissão, recurso de outro treinador ou origem bloqueada no CORS    |
| `404`  | Recurso inexistente (treinador, Pokémon, captura, Pokémon na PokéAPI)          |
| `409`  | E-mail ou ID de Pokémon duplicado                                             |
| `413`  | Payload acima de 10kb                                                         |
| `422`  | Regra de negócio (time cheio)                                                 |
| `429`  | Rate limit excedido                                                           |
| `500`  | Erro interno não mapeado (sem stack trace na resposta)                        |
| `502` / `504` | PokéAPI fora do ar / timeout                                           |

---

## ✅ Testes Automatizados (Entrega 4)

Pirâmide de testes com **Jest + ts-jest** e **Supertest**:

| Camada                 | Onde                  | Como                                                                                       |
| ---------------------- | --------------------- | ------------------------------------------------------------------------------------------ |
| Unitários (`*.spec.ts`)| `tests/unit/`         | Casos de uso e entidades com repositórios **In-Memory** e Fakes (sem banco/rede, ~2s)      |
| Integração/E2E (`*.test.ts`) | `tests/integration/` | App Express real + PostgreSQL (`pokemanager_test`); PokéAPI interceptada com **nock** |

Destaques:

- **Limite de 6 Pokémons:** fronteira válida (6º entra), 7º lança `TeamFullError` sem chamar a PokéAPI, Pokémons soltos
  não contam, limite isolado por treinador.
- **Fluxos HTTP:** Register → Login → Catch → List → Release, refresh com rotação e reuso bloqueado, logout com
  blacklist, RBAC (401/403/200), BOLA, XSS, injeção de operadores, Zod 400, payload 413, CORS, Helmet e rate limit 429.
- **Cobertura:** limite mínimo de **80%** (branches, functions, lines, statements) sobre domínio e aplicação — a
  suíte atual cobre 100% das linhas.

```bash
docker compose up -d postgres   # banco usado pelos testes de integração
npm run test                    # unitários + integração
npm run test:unit               # só unitários (não precisa de banco)
npm run test:coverage           # relatório em coverage/lcov-report/index.html
```

O `.env.test` aponta para o banco **separado** `pokemanager_test` (criado automaticamente pelo `prisma migrate deploy`)
e reaproveita usuário/senha/porta do seu `.env`. Cada suíte limpa as tabelas antes de cada teste.

---

## 🐳 Docker & Produção (Entrega 4)

**Dockerfile multi-stage** em 3 estágios:

1. `deps` — `npm ci --omit=dev` (só dependências de produção);
2. `builder` — `npm ci` + `prisma generate` + `tsc` + `tsc-alias` → `dist/`;
3. `runner` — apenas `dist/`, `prisma/` e `node_modules` de produção, usuário **`node` (não-root)**, `HEALTHCHECK`
   em `/health`. Imagem final de ~150 MB comprimida, sem `src/`, testes ou devDependencies.

Na inicialização: `prisma migrate deploy` → seed do ADMIN (se configurado) → `exec node dist/main/server.js`
(o Node vira o PID 1 e recebe o `SIGTERM`).

**Graceful shutdown** (`src/main/server.ts`): ao receber `SIGTERM`/`SIGINT`, para de aceitar conexões, conclui as
requisições ativas, fecha o pool do Prisma e sai com código 0 (força a saída após 10s).

```bash
docker build -t pokemanager-api:prod .
docker run --rm --entrypoint whoami pokemanager-api:prod      # → node

# Simulação local de produção (sem pgAdmin, volume próprio)
JWT_SECRET=<segredo-com-32+-caracteres> docker compose -f docker-compose.prod.yml up --build -d
docker compose -f docker-compose.prod.yml logs -f api
docker compose -f docker-compose.prod.yml down               # observe o SIGTERM tratado nos logs
```

### Observabilidade

- Logs **JSON** com Pino em produção (coloridos com `pino-pretty` em dev; silenciosos nos testes).
- `pino-http` registra método, rota, status e `responseTime` (ignora `/health`).
- *Redaction*: `authorization`, cookies, `password`, `token` e `refreshToken` aparecem como `[REDACTED]`.

---

## 🔄 CI/CD (GitHub Actions + Render)

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda a cada push/PR em `main` e `develop`:

1. **Lint, Build & Automated Tests** — PostgreSQL efêmero (`services`), `npm ci`, `prisma generate`, **ESLint** e
   **typecheck**, `prisma migrate deploy`, `npm run test:ci` (cobertura com limite de 80%), `npm run build` e upload do
   relatório de cobertura como artefato.
2. **Docker Multi-Stage Build** — constrói a imagem de produção e verifica que roda como usuário não-root.

**Branch protection (recomendado):** Settings → Branches → regra para `main` com *Require a pull request* e
*Require status checks* (`Lint, Build & Automated Tests`).

### Deploy no Render

O [`render.yaml`](render.yaml) (Blueprint) cria o PostgreSQL gerenciado e o Web Service Docker:

1. Render → **New + → Blueprint** → selecione o repositório `pokemanager-api`.
2. O Render provisiona o banco `pokemanager-db`, injeta o `DATABASE_URL`, gera um `JWT_SECRET` aleatório e configura
   `NODE_ENV=production`, `TRUST_PROXY=1` e o **Health Check Path** `/health`.
3. Preencha `SEED_ADMIN_EMAIL` e `SEED_ADMIN_PASSWORD` no painel para criar o ADMIN no primeiro deploy.
4. O deploy automático usa `autoDeployTrigger: checksPass`: a `main` só vai para produção depois que o CI passar.
5. Valide `https://<sua-url>.onrender.com/health` (`"database": "connected"`) e o Swagger em `/api/docs`.

> Alternativa sem Blueprint: crie o PostgreSQL (plano Free) e um Web Service com runtime **Docker**, Health Check Path
> `/health`, e cadastre as variáveis da tabela acima (use a *Internal Database URL* em `DATABASE_URL`).

---

## 🐘 Persistência, Validação e PokéAPI (Entrega 2)

- **Prisma ORM** — schema em [`prisma/schema.prisma`](prisma/schema.prisma) (`Pokemon`, `Trainer`, `Capture`,
  `RefreshToken`, enum `Role`) e migrations versionadas em `prisma/migrations/`. Os repositórios Prisma substituem o
  In-Memory sem alterar o domínio (o repositório nativo com `pg` da Aula 8 segue em `infrastructure/database/postgres/`
  como referência).
- **Zod** — middleware genérico [`validateRequest`](src/infrastructure/http/middlewares/validateRequest.ts) para
  `body`, `query` e `params`; schemas em `src/infrastructure/http/schemas/`.
- **PokéAPI** — contrato `IPokeApiGateway` no domínio e implementação com `fetch` em
  [`fetchPokeApi.gateway.ts`](src/infrastructure/providers/fetchPokeApi.gateway.ts) (timeout de 5s, 404 → `null`,
  falhas → `502`/`504`).

```bash
npx prisma migrate dev --name <nome>   # cria/aplica uma migration (dev)
npx prisma studio                      # painel em http://localhost:5555
```

---

## ✅ Checklists das Entregas

### Entrega 1 — Clean Architecture, In-Memory e contrato REST

- [x] Estrutura com Clean Architecture (domain / application / infrastructure / main)
- [x] `tsconfig.json` rigoroso (`strict`) com path aliases (`@domain/*`, `@application/*`, ...)
- [x] ESLint e Prettier integrados e sem alertas
- [x] `IPokemonRepository` no domínio + `InMemoryPokemonRepository`
- [x] CRUD de `/api/v1/pokemons` com filtro por tipo (`req.query`)
- [x] `/api/docs` com Swagger / OpenAPI 3.0
- [x] Tratamento global de erros com `AppError`

### Entrega 2 — Persistência, Zod e PokéAPI

- [x] Repositórios Prisma substituindo o In-Memory sem alterar o domínio
- [x] `IPokeApiGateway` + implementação com `fetch` em `infrastructure/providers/`
- [x] `GET /api/v1/pokedex/search?name=`
- [x] `POST /api/v1/trainers`
- [x] `POST /api/v1/trainers/:trainerId/captures` com limite de 6 Pokémons no time ativo
- [x] `GET /api/v1/trainers/:trainerId/team`
- [x] Validação Zod em todas as rotas + middleware global de erros e exceções de domínio

### Entrega 3 — JWT, RBAC e Hardening OWASP

- [x] `POST /api/v1/auth/register` com senha criptografada (bcrypt)
- [x] `POST /api/v1/auth/login` emitindo JWT Bearer Token **e** Refresh Token
- [x] `POST /api/v1/me/team/catch` usando o ID do treinador extraído do JWT
- [x] `DELETE /api/v1/me/team/:captureId` (apenas o dono — ADMIN como moderador)
- [x] `PATCH /api/v1/trainers/:id/role` protegido por RBAC (`GYM_LEADER` / `ADMIN`)
- [x] Middleware de autenticação validando `Authorization: Bearer <token>`
- [x] Helmet, CORS e Rate Limiter
- [x] DTOs/serialização: hash de senha e dados sensíveis nunca vazam no JSON
- [x] Validação do `.env` com Zod no startup
- [x] Extras: refresh com rotação + cookie HttpOnly, logout com blacklist, `/auth/me`, sanitização XSS/NoSQL

### Entrega 4 — Docker, Testes, CI/CD e Deploy

- [x] Dockerfile multi-stage (3 estágios, usuário não-root, healthcheck)
- [x] `docker compose up` sobe API + PostgreSQL (migrations e seed automáticos)
- [x] Testes unitários dos casos de uso (ex: limite de 6 Pokémons) com repositórios In-Memory
- [x] Testes de integração/E2E com Supertest (Register, Login, Catch, List e mais)
- [x] `.github/workflows/ci.yml` com lint, typecheck, testes e build a cada push/PR
- [x] Logs estruturados (Pino), `/health` e graceful shutdown
- [x] Blueprint do Render (`render.yaml`) com PostgreSQL gerenciado e Swagger ativo em produção
- [ ] Publicar no Render e atualizar a URL de produção no topo deste README

---

## 👤 Autor

Desenvolvido por **Rubem Corrêa**

Estudante de Ciência da Computação — UFF / ICT.
