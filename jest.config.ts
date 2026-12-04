import type { Config } from 'jest';

const config: Config = {
  // 1. Motor de compilação TS sob demanda para os testes
  preset: 'ts-jest',
  testEnvironment: 'node',
  // Com "isolatedModules" no tsconfig o ts-jest só transpila (rápido); a
  // checagem de tipos de src/ e tests/ fica com `npm run typecheck`.

  // 2. Onde procurar arquivos de teste
  roots: ['<rootDir>/tests'],
  testMatch: [
    '**/*.spec.ts', // Padrão unitário (especificação de comportamento)
    '**/*.test.ts', // Padrão integração / E2E
  ],

  // 3. Limpeza automática de espiões e mocks antes de cada teste
  clearMocks: true,

  // 4. Mapeamento dos Path Aliases idêntico ao tsconfig.json
  moduleNameMapper: {
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@application/(.*)$': '<rootDir>/src/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@main/(.*)$': '<rootDir>/src/main/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
  },

  // 5. Cobertura de Código: regras de negócio (domínio + casos de uso)
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/application/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
    '!src/domain/repositories/**', // interfaces puras
    '!src/domain/providers/**', // interfaces puras
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text-summary', 'text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

export default config;
