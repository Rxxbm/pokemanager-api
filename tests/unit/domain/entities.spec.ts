import { Trainer } from '@domain/entities/trainer.entity';
import { Pokemon } from '@domain/entities/pokemon.entity';
import { AppError } from '@domain/errors/app.error';
import { makeCapture, makeTrainer } from '@tests/helpers/factories';

describe('Entidades de Domínio (Unit)', () => {
  describe('Trainer', () => {
    it('deve atribuir o papel TRAINER por padrão', () => {
      const trainer = new Trainer({
        id: '1',
        name: 'Professor Oak',
        email: 'oak@pallet.com',
        city: 'Pallet Town',
        password: 'hashed',
      });

      expect(trainer.role).toBe('TRAINER');
      expect(trainer.isAdmin()).toBe(false);
      expect(trainer.hasPassword()).toBe(true);
    });

    it.each([
      [{ name: ' ' }, 'Nome do Treinador é obrigatório.'],
      [{ email: 'email-invalido' }, 'E-mail do Treinador inválido.'],
      [{ city: '' }, 'Cidade do Treinador é obrigatória.'],
      [{ password: undefined }, 'A senha do Treinador é obrigatória.'],
      [{ role: 'CHAMPION' }, 'Papel de acesso inválido.'],
    ])('deve validar invariantes (%o)', (override, message) => {
      expect(() =>
        makeTrainer(override as Parameters<typeof makeTrainer>[0]),
      ).toThrow(expect.objectContaining({ message, statusCode: 400 }));
    });

    it('deve identificar contas legadas sem senha e contas ADMIN', () => {
      expect(makeTrainer({ password: '' }).hasPassword()).toBe(false);
      expect(makeTrainer({ role: 'ADMIN' }).isAdmin()).toBe(true);
    });
  });

  describe('Capture', () => {
    it('deve expor cópias defensivas de tipos e atributos', () => {
      const capture = makeCapture();
      capture.types.push('FIRE');
      capture.stats.hp = 0;

      expect(capture.types).toEqual(['ELECTRIC']);
      expect(capture.stats.hp).toBe(35);
      expect(capture.imageUrl).toBeNull();
      expect(capture.capturedAt).toBeInstanceOf(Date);
    });

    it.each([
      { trainerId: '' },
      { name: ' ' },
      { types: [] },
      { stats: { hp: -1, attack: 1, defense: 1, speed: 1 } },
    ])('deve validar invariantes (%o)', (override) => {
      expect(() => makeCapture(override)).toThrow(AppError as never);
    });
  });

  describe('Pokemon', () => {
    const base = {
      id: '25',
      name: 'Pikachu',
      type: 'ELECTRIC',
      hp: 35,
      attack: 55,
      defense: 40,
      level: 5,
    };

    it('deve criar um Pokémon válido sem treinador', () => {
      const pokemon = new Pokemon(base);
      expect(pokemon.trainerId).toBeNull();
      expect(pokemon.toProps()).toEqual(base);
    });

    it.each([
      { name: '' },
      { type: ' ' },
      { hp: -1 },
      { level: 0 },
      { level: 101 },
      { level: 1.5 },
    ])('deve validar invariantes (%o)', (override) => {
      expect(() => new Pokemon({ ...base, ...override })).toThrow(
        AppError as never,
      );
    });
  });
});
