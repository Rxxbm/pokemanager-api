/**
 * Especificação OpenAPI 3.0 escrita à mão.
 *
 * Optamos por declarar o documento manualmente (em vez de gerar via
 * swagger-autogen) para ter controle total sobre o schema dos parâmetros —
 * isso evita o bug de path param virar "object" e habilita os campos de
 * seleção (enum) na aba "Try it out".
 */

import { POKEMON_TYPES } from '@infrastructure/http/schemas/pokemon.schemas';

export { POKEMON_TYPES };

const pokemonProperties = {
  id: { type: 'string', example: '25' },
  name: { type: 'string', example: 'Pikachu' },
  type: { type: 'string', enum: POKEMON_TYPES, example: 'ELECTRIC' },
  hp: { type: 'integer', minimum: 0, example: 35 },
  attack: { type: 'integer', minimum: 0, example: 55 },
  defense: { type: 'integer', minimum: 0, example: 40 },
  level: { type: 'integer', minimum: 1, maximum: 100, example: 5 },
  trainerId: {
    type: 'string',
    format: 'uuid',
    nullable: true,
    description: 'Treinador dono do Pokémon (opcional).',
  },
};

const ROLES = ['TRAINER', 'GYM_LEADER', 'ADMIN'];

const trainerProperties = {
  id: { type: 'string', format: 'uuid' },
  name: { type: 'string', example: 'Ash Ketchum' },
  email: { type: 'string', format: 'email', example: 'ash@pallet.com' },
  city: { type: 'string', example: 'Pallet Town' },
  role: {
    type: 'string',
    enum: ROLES,
    example: 'TRAINER',
    description: 'Papel de acesso (RBAC).',
  },
};

const passwordProperty = {
  type: 'string',
  format: 'password',
  minLength: 8,
  maxLength: 72,
  example: 'pikachuMaster123',
};

const dataContent = (schema: object, message?: string) => ({
  'application/json': {
    schema: {
      type: 'object',
      properties: {
        ...(message && { message: { type: 'string', example: message } }),
        data: schema,
      },
    },
  },
});

const idParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Identificador do Pokémon no catálogo local.',
  schema: { type: 'string', example: '25' },
};

const trainerIdPathParameter = {
  name: 'trainerId',
  in: 'path',
  required: true,
  description: 'Identificador (UUID) do Treinador.',
  schema: { type: 'string', format: 'uuid' },
};

const errorContent = (example?: object) => ({
  'application/json': {
    schema: { $ref: '#/components/schemas/ErrorResponse' },
    ...(example && { example }),
  },
});

const pokemonStatsProperties = {
  hp: { type: 'integer', example: 35 },
  attack: { type: 'integer', example: 55 },
  defense: { type: 'integer', example: 40 },
  speed: { type: 'integer', example: 90 },
};

const trainerIdParameter = {
  name: 'id',
  in: 'path',
  required: true,
  description: 'Identificador (UUID) do Treinador.',
  schema: { type: 'string', format: 'uuid' },
};

export const openapiDocument = {
  openapi: '3.0.0',
  info: {
    version: '4.0.0',
    title: 'PokéManager API',
    description:
      'API RESTful para gerenciamento do catálogo e times de Pokémons ' +
      '(PostgreSQL + Prisma, Zod, PokéAPI, autenticação JWT com Refresh Token, ' +
      'RBAC e hardening OWASP). Disciplina de Desenvolvimento de APIs Modernas ' +
      '(UFF / ICT / RCM).\n\n' +
      '**Como autenticar:** faça `POST /api/v1/auth/login`, copie o `token` e ' +
      'clique em **Authorize** 🔓 (cole apenas o token, sem o prefixo Bearer).\n\n' +
      '**Papéis:** `TRAINER` (padrão do cadastro), `GYM_LEADER` e `ADMIN`.',
  },
  // URL relativa: funciona em localhost e na URL de produção (Render)
  servers: [{ url: '/', description: 'Servidor atual' }],
  tags: [
    {
      name: 'Auth',
      description:
        'Cadastro, login (JWT + Refresh Token), renovação e encerramento de sessão',
    },
    {
      name: 'Me',
      description:
        'Time do treinador autenticado (o ID vem do JWT, nunca do cliente)',
    },
    {
      name: 'Health',
      description: 'Monitoramento da API e do banco (usado pelo Render)',
    },
    {
      name: 'Pokemons',
      description: 'Endpoints de gerenciamento do catálogo local de Pokémons',
    },
    {
      name: 'Trainers',
      description: 'Endpoints de gerenciamento de Treinadores',
    },
    {
      name: 'Pokedex',
      description: 'Consulta direta à PokéAPI oficial (https://pokeapi.co)',
    },
    {
      name: 'Captures',
      description:
        'Captura de Pokémons (dados da PokéAPI) e time ativo do Treinador',
    },
  ],
  paths: {
    '/api/v1/pokemons': {
      get: {
        tags: ['Pokemons'],
        summary: 'Lista os Pokémons do catálogo local',
        description:
          'Retorna todos os Pokémons cadastrados. Use o parâmetro `type` para ' +
          'filtrar por tipo elemental (selecione uma opção na lista).',
        parameters: [
          {
            name: 'type',
            in: 'query',
            required: false,
            description: 'Filtra os Pokémons pelo tipo elemental.',
            schema: { type: 'string', enum: POKEMON_TYPES },
          },
          {
            name: 'minLevel',
            in: 'query',
            required: false,
            description: 'Nível mínimo (inteiro de 1 a 100). Padrão: 1.',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 1 },
          },
          {
            name: 'maxLevel',
            in: 'query',
            required: false,
            description: 'Nível máximo (inteiro de 1 a 100). Padrão: 100.',
            schema: { type: 'integer', minimum: 1, maximum: 100, default: 100 },
          },
        ],
        responses: {
          '200': {
            description: 'Lista de Pokémons retornada com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Pokemon' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Pokemons'],
        summary: 'Cadastra um novo Pokémon no catálogo local',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreatePokemonInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Pokémon cadastrado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Pokémon cadastrado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/Pokemon' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Regra de negócio violada (ex: nome/tipo vazio).',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Já existe um Pokémon cadastrado com este ID.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/pokemons/search': {
      get: {
        tags: ['Pokemons'],
        summary: 'Busca Pokémons por nome (parcial, ignora maiúsculas)',
        description: 'Usa `ILIKE` no PostgreSQL. Ex: `pika` retorna Pikachu.',
        parameters: [
          {
            name: 'name',
            in: 'query',
            required: true,
            description: 'Trecho do nome do Pokémon.',
            schema: { type: 'string', example: 'pika' },
          },
        ],
        responses: {
          '200': {
            description: 'Lista de Pokémons que contêm o termo no nome.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Pokemon' },
                    },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Termo de busca ausente.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/pokemons/count': {
      get: {
        tags: ['Pokemons'],
        summary: 'Conta o total de Pokémons do catálogo',
        responses: {
          '200': {
            description: 'Total de Pokémons cadastrados.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'object',
                      properties: { total: { type: 'integer', example: 3 } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/pokemons/{id}/level': {
      patch: {
        tags: ['Pokemons'],
        summary: 'Atualiza o nível de um Pokémon',
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['level'],
                properties: {
                  level: {
                    type: 'integer',
                    minimum: 1,
                    maximum: 100,
                    example: 36,
                  },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Nível atualizado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Nível do Pokémon atualizado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/Pokemon' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Nível inválido (inteiro entre 1 e 100).',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '404': {
            description: 'Pokémon não encontrado no catálogo.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/pokemons/{id}': {
      get: {
        tags: ['Pokemons'],
        summary: 'Busca uma espécie local por ID',
        parameters: [idParameter],
        responses: {
          '200': {
            description: 'Pokémon encontrado.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/Pokemon' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Pokémon não encontrado no catálogo.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      put: {
        tags: ['Pokemons'],
        summary: 'Atualiza os dados de um Pokémon no catálogo local',
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdatePokemonInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Pokémon atualizado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Pokémon atualizado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/Pokemon' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Pokémon não encontrado no catálogo.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      delete: {
        tags: ['Pokemons'],
        summary: 'Remove um Pokémon do catálogo local',
        parameters: [idParameter],
        responses: {
          '204': {
            description: 'Pokémon removido com sucesso (sem conteúdo).',
          },
          '404': {
            description: 'Pokémon não encontrado no catálogo.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/trainers': {
      get: {
        tags: ['Trainers'],
        summary: 'Lista os Treinadores cadastrados',
        responses: {
          '200': {
            description: 'Lista de Treinadores.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Trainer' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ['Trainers'],
        summary: 'Cadastra um novo Treinador',
        description:
          'Equivalente ao `POST /api/v1/auth/register` (mantido por ' +
          'compatibilidade com a Entrega 2). Exige senha e sempre cria TRAINER.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateTrainerInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Treinador cadastrado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Treinador cadastrado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/Trainer' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Dados inválidos.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Já existe um Treinador cadastrado com este e-mail.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/trainers/{id}': {
      get: {
        tags: ['Trainers'],
        summary: 'Busca um Treinador por ID',
        parameters: [trainerIdParameter],
        responses: {
          '200': {
            description: 'Treinador encontrado.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/Trainer' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Treinador não encontrado.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
      put: {
        tags: ['Trainers'],
        summary: 'Atualiza os dados de um Treinador',
        parameters: [trainerIdParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateTrainerInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Treinador atualizado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Treinador atualizado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/Trainer' },
                  },
                },
              },
            },
          },
          '404': {
            description: 'Treinador não encontrado.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
          '409': {
            description: 'Já existe um Treinador cadastrado com este e-mail.',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ErrorResponse' },
              },
            },
          },
        },
      },
    },
    '/api/v1/pokedex/search': {
      get: {
        tags: ['Pokedex'],
        summary: 'Consulta um Pokémon direto na PokéAPI oficial',
        description:
          'Busca o Pokémon pelo nome exato na PokéAPI e retorna um DTO ' +
          'formatado (tipos, imagem oficial, altura/peso e atributos base). ' +
          'Nada é gravado no banco.',
        parameters: [
          {
            name: 'name',
            in: 'query',
            required: true,
            description:
              'Nome do Pokémon na PokéAPI (ignora maiúsculas). Ex: pikachu, mr-mime.',
            schema: { type: 'string', example: 'pikachu' },
          },
        ],
        responses: {
          '200': {
            description: 'Pokémon encontrado na PokéAPI.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/PokedexPokemon' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Parâmetro `name` ausente ou inválido (Zod).',
            content: errorContent(),
          },
          '404': {
            description: 'Pokémon não existe na PokéAPI.',
            content: errorContent({
              status: 'error',
              statusCode: 404,
              message: 'Pokémon "digimon" não encontrado na PokéAPI.',
            }),
          },
          '502': {
            description: 'Falha ao se comunicar com a PokéAPI.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/trainers/{trainerId}/captures': {
      post: {
        tags: ['Captures'],
        summary: 'Captura um Pokémon para o Treinador',
        description:
          'Consulta a PokéAPI (imagem, atributos base e tipos), valida a regra ' +
          'de negócio (máximo de **6** Pokémons no time ativo) e salva a ' +
          'captura no banco associada ao Treinador.',
        parameters: [trainerIdPathParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CapturePokemonInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Pokémon capturado com sucesso.',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: {
                      type: 'string',
                      example: 'Pokémon capturado com sucesso!',
                    },
                    data: { $ref: '#/components/schemas/CapturedPokemon' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'Dados de entrada inválidos (Zod).',
            content: errorContent(),
          },
          '404': {
            description:
              'Treinador não encontrado ou Pokémon inexistente na PokéAPI.',
            content: errorContent(),
          },
          '422': {
            description: 'Regra de negócio: o time ativo já possui 6 Pokémons.',
            content: errorContent({
              status: 'error',
              statusCode: 422,
              message:
                'O treinador já possui 6 Pokémons no time ativo. Não é possível capturar mais.',
              details: { maxTeamSize: 6 },
            }),
          },
          '502': {
            description: 'Falha ao se comunicar com a PokéAPI.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/trainers/{trainerId}/team': {
      get: {
        tags: ['Captures'],
        summary: 'Lista o time ativo do Treinador',
        parameters: [trainerIdPathParameter],
        responses: {
          '200': {
            description: 'Time atual do Treinador (até 6 Pokémons).',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    data: { $ref: '#/components/schemas/Team' },
                  },
                },
              },
            },
          },
          '400': {
            description: 'trainerId não é um UUID válido (Zod).',
            content: errorContent(),
          },
          '404': {
            description: 'Treinador não encontrado.',
            content: errorContent(),
          },
        },
      },
    },
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Healthcheck profundo (API + PostgreSQL)',
        responses: {
          '200': {
            description: 'API e banco operacionais.',
            content: {
              'application/json': {
                example: {
                  status: 'healthy',
                  uptime: 42.1,
                  timestamp: '2026-12-03T12:00:00.000Z',
                  database: 'connected',
                },
              },
            },
          },
          '503': { description: 'Banco de dados indisponível.' },
        },
      },
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cadastra um Treinador com senha criptografada (bcrypt)',
        description:
          'O papel é sempre `TRAINER`: qualquer campo extra (ex: `role`) é ' +
          'descartado. A resposta nunca contém o hash da senha.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CreateTrainerInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Treinador cadastrado.',
            content: dataContent(
              { $ref: '#/components/schemas/Trainer' },
              'Treinador cadastrado com sucesso!',
            ),
          },
          '400': {
            description: 'Dados de entrada inválidos (Zod).',
            content: errorContent(),
          },
          '409': {
            description: 'E-mail já cadastrado.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Autentica e emite o JWT Bearer Token e o Refresh Token',
        description:
          'Retorna o Access Token (JWT, 15 min) e o Refresh Token (UUID opaco, ' +
          '7 dias). O Refresh Token também é gravado no cookie HttpOnly ' +
          '`refreshToken`. Rate limit estrito contra força bruta.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Login realizado.',
            content: dataContent(
              { $ref: '#/components/schemas/AuthSession' },
              'Login realizado com sucesso!',
            ),
          },
          '400': {
            description: 'Dados de entrada inválidos (Zod).',
            content: errorContent(),
          },
          '401': {
            description: 'Credenciais inválidas.',
            content: errorContent({
              status: 'error',
              statusCode: 401,
              message: 'Credenciais inválidas.',
            }),
          },
        },
      },
    },
    '/api/v1/auth/refresh-token': {
      post: {
        tags: ['Auth'],
        summary: 'Renova a sessão (rotação do Refresh Token)',
        description:
          'Envie o `refreshToken` no corpo **ou** deixe o navegador enviar o ' +
          'cookie HttpOnly. Emite um novo par de tokens e invalida o Refresh ' +
          'Token usado (reuso retorna 401).',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RefreshTokenInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Tokens renovados.',
            content: dataContent(
              { $ref: '#/components/schemas/RefreshedTokens' },
              'Tokens renovados com sucesso!',
            ),
          },
          '400': {
            description: 'refreshToken não é um UUID (Zod).',
            content: errorContent(),
          },
          '401': {
            description:
              'Refresh Token ausente, inválido, expirado ou já usado.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Encerra a sessão e revoga o Access Token atual',
        description:
          'Coloca o JWT na blacklist até sua expiração natural e apaga os ' +
          'Refresh Tokens do treinador.',
        responses: {
          '200': {
            description: 'Sessão encerrada.',
            content: {
              'application/json': {
                example: { message: 'Sessão encerrada com sucesso!' },
              },
            },
          },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Retorna o perfil do treinador autenticado',
        responses: {
          '200': {
            description: 'Perfil (DTO sem senha).',
            content: dataContent({ $ref: '#/components/schemas/Trainer' }),
          },
        },
      },
    },
    '/api/v1/me/team': {
      get: {
        tags: ['Me'],
        summary: 'Lista o meu time ativo',
        responses: {
          '200': {
            description: 'Time do treinador autenticado (até 6 Pokémons).',
            content: dataContent({ $ref: '#/components/schemas/Team' }),
          },
        },
      },
    },
    '/api/v1/me/team/catch': {
      post: {
        tags: ['Me'],
        summary: 'Captura um Pokémon para o treinador do token',
        description:
          'O ID do treinador é extraído do JWT. Consulta a PokéAPI e valida o ' +
          'limite de **6** Pokémons no time ativo antes de salvar.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/CapturePokemonInput' },
            },
          },
        },
        responses: {
          '201': {
            description: 'Pokémon capturado.',
            content: dataContent(
              { $ref: '#/components/schemas/CapturedPokemon' },
              'Pokémon capturado com sucesso!',
            ),
          },
          '400': {
            description: 'Dados de entrada inválidos (Zod).',
            content: errorContent(),
          },
          '404': {
            description: 'Pokémon inexistente na PokéAPI.',
            content: errorContent(),
          },
          '422': {
            description: 'Regra de negócio: o time ativo já possui 6 Pokémons.',
            content: errorContent({
              status: 'error',
              statusCode: 422,
              message:
                'O treinador já possui 6 Pokémons no time ativo. Não é possível capturar mais.',
              details: { maxTeamSize: 6 },
            }),
          },
          '502': {
            description: 'Falha ao se comunicar com a PokéAPI.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/me/team/{captureId}': {
      delete: {
        tags: ['Me'],
        summary: 'Solta um Pokémon do time',
        description:
          'Apenas o próprio dono pode soltar o Pokémon (o ADMIN pode moderar ' +
          'qualquer time). O registro é mantido como histórico (inativo).',
        parameters: [
          {
            name: 'captureId',
            in: 'path',
            required: true,
            description: 'ID (UUID) da captura retornado no catch/time.',
            schema: { type: 'string', format: 'uuid' },
          },
        ],
        responses: {
          '204': { description: 'Pokémon solto (sem conteúdo).' },
          '400': {
            description: 'captureId não é um UUID (Zod).',
            content: errorContent(),
          },
          '404': {
            description: 'Captura inexistente ou já solta.',
            content: errorContent(),
          },
        },
      },
    },
    '/api/v1/trainers/{id}/role': {
      patch: {
        tags: ['Trainers'],
        summary: 'Altera o papel de acesso de um Treinador (RBAC)',
        description:
          'Somente `GYM_LEADER` e `ADMIN`. Para evitar escalonamento de ' +
          'privilégio, apenas um `ADMIN` concede ou revoga o papel `ADMIN`. ' +
          'O novo papel vale no próximo login/refresh do treinador.',
        parameters: [trainerIdParameter],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/UpdateRoleInput' },
            },
          },
        },
        responses: {
          '200': {
            description: 'Papel atualizado.',
            content: dataContent(
              { $ref: '#/components/schemas/Trainer' },
              'Papel do Treinador atualizado com sucesso!',
            ),
          },
          '400': {
            description: 'Papel inválido (Zod).',
            content: errorContent(),
          },
          '404': {
            description: 'Treinador não encontrado.',
            content: errorContent(),
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Cole o `token` retornado pelo login (sem o "Bearer").',
      },
    },
    schemas: {
      Pokemon: {
        type: 'object',
        properties: pokemonProperties,
      },
      CreatePokemonInput: {
        type: 'object',
        required: ['id', 'name', 'type', 'hp', 'attack', 'defense', 'level'],
        description:
          'O campo `trainerId` é opcional (UUID de um Treinador existente).',
        properties: pokemonProperties,
      },
      UpdatePokemonInput: {
        type: 'object',
        description: 'Todos os campos são opcionais; envie apenas o que mudar.',
        properties: {
          name: { type: 'string', example: 'Raichu' },
          type: { type: 'string', enum: POKEMON_TYPES, example: 'ELECTRIC' },
          hp: { type: 'integer', minimum: 0, example: 60 },
          attack: { type: 'integer', minimum: 0, example: 90 },
          defense: { type: 'integer', minimum: 0, example: 55 },
          level: { type: 'integer', minimum: 1, maximum: 100, example: 36 },
          trainerId: pokemonProperties.trainerId,
        },
      },
      Trainer: {
        type: 'object',
        properties: trainerProperties,
      },
      CreateTrainerInput: {
        type: 'object',
        required: ['name', 'email', 'city', 'password'],
        properties: {
          name: trainerProperties.name,
          email: trainerProperties.email,
          city: trainerProperties.city,
          password: passwordProperty,
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: trainerProperties.email,
          password: passwordProperty,
        },
      },
      RefreshTokenInput: {
        type: 'object',
        properties: {
          refreshToken: {
            type: 'string',
            format: 'uuid',
            description: 'Opcional se o cookie HttpOnly for enviado.',
          },
        },
      },
      RefreshedTokens: {
        type: 'object',
        properties: {
          token: {
            type: 'string',
            description: 'Novo Access Token (JWT).',
            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          },
          refreshToken: { type: 'string', format: 'uuid' },
          tokenType: { type: 'string', example: 'Bearer' },
        },
      },
      AuthSession: {
        type: 'object',
        properties: {
          trainer: { $ref: '#/components/schemas/Trainer' },
          token: {
            type: 'string',
            description: 'Access Token (JWT) para o cabeçalho Authorization.',
            example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          },
          refreshToken: { type: 'string', format: 'uuid' },
          tokenType: { type: 'string', example: 'Bearer' },
        },
      },
      UpdateRoleInput: {
        type: 'object',
        required: ['role'],
        properties: {
          role: { ...trainerProperties.role, example: 'GYM_LEADER' },
        },
      },
      UpdateTrainerInput: {
        type: 'object',
        description: 'Todos os campos são opcionais; envie apenas o que mudar.',
        properties: {
          name: trainerProperties.name,
          email: trainerProperties.email,
          city: trainerProperties.city,
        },
      },
      PokedexPokemon: {
        type: 'object',
        properties: {
          pokedexNumber: { type: 'integer', example: 25 },
          name: { type: 'string', example: 'pikachu' },
          types: {
            type: 'array',
            items: { type: 'string' },
            example: ['ELECTRIC'],
          },
          imageUrl: {
            type: 'string',
            nullable: true,
            example:
              'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/25.png',
          },
          heightMeters: { type: 'number', example: 0.4 },
          weightKg: { type: 'number', example: 6 },
          stats: {
            type: 'object',
            properties: {
              hp: { type: 'integer', example: 35 },
              attack: { type: 'integer', example: 55 },
              defense: { type: 'integer', example: 40 },
              specialAttack: { type: 'integer', example: 50 },
              specialDefense: { type: 'integer', example: 50 },
              speed: { type: 'integer', example: 90 },
            },
          },
        },
      },
      CapturePokemonInput: {
        type: 'object',
        required: ['pokemonName'],
        properties: {
          pokemonName: {
            type: 'string',
            example: 'pikachu',
            description: 'Nome do Pokémon na PokéAPI.',
          },
        },
      },
      CapturedPokemon: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          pokedexNumber: { type: 'integer', example: 25 },
          name: { type: 'string', example: 'pikachu' },
          types: {
            type: 'array',
            items: { type: 'string' },
            example: ['ELECTRIC'],
          },
          imageUrl: { type: 'string', nullable: true },
          stats: { type: 'object', properties: pokemonStatsProperties },
          capturedAt: { type: 'string', format: 'date-time' },
        },
      },
      Team: {
        type: 'object',
        properties: {
          trainerId: { type: 'string', format: 'uuid' },
          size: { type: 'integer', example: 1 },
          maxSize: { type: 'integer', example: 6 },
          pokemons: {
            type: 'array',
            items: { $ref: '#/components/schemas/CapturedPokemon' },
          },
        },
      },
      ErrorResponse: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'error' },
          statusCode: { type: 'integer', example: 404 },
          message: {
            type: 'string',
            example: 'Pokémon não encontrado no catálogo.',
          },
          details: {
            type: 'array',
            description:
              'Presente em erros de validação (400) do Zod e em regras de negócio (422).',
            items: {
              type: 'object',
              properties: {
                field: { type: 'string', example: 'level' },
                message: {
                  type: 'string',
                  example: 'O nível deve ser no máximo 100',
                },
              },
            },
          },
        },
      },
    },
  },
};

// ---------------------------------------------------------------------------
// Segurança: marca as rotas protegidas (cadeado + "Authorize" no Swagger) e
// documenta as respostas 401/403/429 de forma consistente.
// ---------------------------------------------------------------------------
type Operation = {
  description?: string;
  security?: unknown;
  responses: Record<string, unknown>;
};

const ANY_ROLE = 'qualquer papel';

const protectedOperations: Record<string, string[] | typeof ANY_ROLE> = {
  'post /api/v1/auth/logout': ANY_ROLE,
  'get /api/v1/auth/me': ANY_ROLE,
  'get /api/v1/me/team': ANY_ROLE,
  'post /api/v1/me/team/catch': ANY_ROLE,
  'delete /api/v1/me/team/{captureId}': ANY_ROLE,
  'get /api/v1/trainers': ['GYM_LEADER', 'ADMIN'],
  'get /api/v1/trainers/{id}': ANY_ROLE,
  'put /api/v1/trainers/{id}': ['próprio treinador', 'ADMIN'],
  'patch /api/v1/trainers/{id}/role': ['GYM_LEADER', 'ADMIN'],
  'post /api/v1/trainers/{trainerId}/captures': ['próprio treinador', 'ADMIN'],
  'post /api/v1/pokemons': ['GYM_LEADER', 'ADMIN'],
  'put /api/v1/pokemons/{id}': ['GYM_LEADER', 'ADMIN'],
  'patch /api/v1/pokemons/{id}/level': ['GYM_LEADER', 'ADMIN'],
  'delete /api/v1/pokemons/{id}': ['GYM_LEADER', 'ADMIN'],
};

const rateLimitedOperations = [
  'post /api/v1/auth/login',
  'post /api/v1/auth/refresh-token',
];

const paths = openapiDocument.paths as unknown as Record<
  string,
  Record<string, Operation>
>;

const operation = (key: string): Operation => {
  const [method, path] = key.split(' ');
  const found = paths[path]?.[method];
  if (!found) throw new Error(`Operação OpenAPI não encontrada: ${key}`);
  return found;
};

for (const [key, roles] of Object.entries(protectedOperations)) {
  const op = operation(key);
  const access =
    roles === ANY_ROLE
      ? '🔒 Requer autenticação (Bearer Token).'
      : `🔒 Requer autenticação. Acesso: ${roles.join(', ')}.`;

  op.security = [{ bearerAuth: [] }];
  op.description = op.description ? `${access}\n\n${op.description}` : access;
  op.responses['401'] = {
    description:
      'Não autenticado: token ausente, inválido, expirado ou revogado.',
    content: errorContent({
      status: 'error',
      statusCode: 401,
      message: 'Token JWT inválido ou expirado.',
    }),
  };

  if (roles !== ANY_ROLE || key.startsWith('delete /api/v1/me/team')) {
    op.responses['403'] = {
      description: 'Autenticado, mas sem permissão para esta ação.',
      content: errorContent(),
    };
  }
}

for (const key of rateLimitedOperations) {
  operation(key).responses['429'] = {
    description: 'Muitas tentativas falhas (rate limit anti força bruta).',
    content: errorContent({
      status: 'error',
      statusCode: 429,
      message:
        'Muitas tentativas de autenticação. Tente novamente em 5 minutos.',
    }),
  };
}
