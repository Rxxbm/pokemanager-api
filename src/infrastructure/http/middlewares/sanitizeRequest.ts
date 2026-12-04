import { Request, Response, NextFunction } from 'express';

// Campos que não passam pela assepsia de XSS: alterar a senha silenciosamente
// mudaria a credencial do usuário (ela só é comparada via hash, nunca exibida).
const RAW_FIELDS = new Set(['password']);

/** Remove tags HTML, pseudo-protocolos e handlers inline de uma string. */
export function sanitizeString(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

/**
 * Anti NoSQL/Object Injection: chaves iniciadas por `$` ou contendo `.` são
 * reescritas com `_` (mesma estratégia do express-mongo-sanitize).
 */
const sanitizeKey = (key: string): string =>
  key.replace(/^\$/, '_').replace(/\./g, '_');

/** Percorre objetos/arrays aplicando a assepsia em chaves e strings. */
export function deepSanitize(target: unknown, key?: string): unknown {
  if (typeof target === 'string') {
    return key && RAW_FIELDS.has(key) ? target : sanitizeString(target);
  }

  if (Array.isArray(target)) {
    return target.map((item) => deepSanitize(item, key));
  }

  if (target !== null && typeof target === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [rawKey, value] of Object.entries(target)) {
      sanitized[sanitizeKey(rawKey)] = deepSanitize(value, rawKey);
    }
    return sanitized;
  }

  return target;
}

/**
 * Sanitização profunda (NoSQL + XSS) de body, query e params.
 *
 * Implementação própria em vez do `express-mongo-sanitize`: no Express 5 o
 * `req.query` é um getter e o pacote quebra ao tentar reatribuí-lo.
 */
export const sanitizeRequest = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }

  if (req.query && typeof req.query === 'object') {
    Object.defineProperty(req, 'query', {
      value: deepSanitize(req.query),
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  if (req.params && typeof req.params === 'object') {
    req.params = deepSanitize(req.params) as typeof req.params;
  }

  next();
};
