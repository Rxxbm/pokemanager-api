import { HelmetOptions } from 'helmet';

export const helmetOptions: HelmetOptions = {
  // Oculta o X-Powered-By: Express (dificulta a busca por CVEs da versão)
  hidePoweredBy: true,

  // Força HTTPS por 1 ano (o navegador ignora o HSTS em http://localhost)
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },

  // Impede que a API/Swagger seja embutida em <iframe> (anti-Clickjacking)
  frameguard: { action: 'deny' },

  // Bloqueia MIME sniffing
  noSniff: true,

  // CSP flexibilizado apenas para o Swagger UI (scripts/estilos inline)
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      // Sem isso o Swagger quebra em http://localhost (assets viram https)
      upgradeInsecureRequests: null,
    },
  },
};
