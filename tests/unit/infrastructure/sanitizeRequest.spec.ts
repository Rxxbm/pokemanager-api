import { Request, Response } from 'express';
import {
  deepSanitize,
  sanitizeRequest,
  sanitizeString,
} from '@infrastructure/http/middlewares/sanitizeRequest';

describe('sanitizeRequest (Unit)', () => {
  it('deve remover tags, scripts, pseudo-protocolos e handlers inline (XSS)', () => {
    expect(sanitizeString('<script>alert("xss")</script>Red')).toBe('Red');
    expect(sanitizeString('<img src=x onerror=alert(1)>Ash')).toBe('Ash');
    expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
    expect(sanitizeString('Pallet Town')).toBe('Pallet Town');
  });

  it('deve neutralizar operadores NoSQL ($) e chaves com ponto em objetos aninhados', () => {
    expect(
      deepSanitize({ email: { $gt: '' }, 'a.b': 1, list: [{ $where: 'x' }] }),
    ).toEqual({ email: { _gt: '' }, a_b: 1, list: [{ _where: 'x' }] });
  });

  it('não deve alterar o campo password (é só comparado via hash)', () => {
    expect(deepSanitize({ password: '<b>Senha#1</b>' })).toEqual({
      password: '<b>Senha#1</b>',
    });
  });

  it('deve sanitizar body, query e params da requisição', () => {
    const req = {
      body: { name: '<b>Misty</b>' },
      query: { name: '<i>star</i>mie' },
      params: { id: '<script></script>25' },
    } as unknown as Request;
    const next = jest.fn();

    sanitizeRequest(req, {} as Response, next);

    expect(req.body).toEqual({ name: 'Misty' });
    expect(req.query).toEqual({ name: 'starmie' });
    expect(req.params).toEqual({ id: '25' });
    expect(next).toHaveBeenCalledTimes(1);
  });
});
