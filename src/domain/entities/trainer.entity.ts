import { AppError } from '@domain/errors/app.error';

// Papéis de acesso (RBAC). O autocadastro sempre recebe TRAINER; GYM_LEADER e
// ADMIN só são concedidos pela rota protegida PATCH /trainers/:id/role.
export const ROLES = ['TRAINER', 'GYM_LEADER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];
export const DEFAULT_ROLE: Role = 'TRAINER';

export interface TrainerProps {
  id: string;
  name: string;
  email: string;
  city: string;
  /** Hash da senha (bcrypt). Nunca a senha em texto puro. */
  password: string;
  role?: Role;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class Trainer {
  private props: Required<TrainerProps>;

  constructor(props: TrainerProps) {
    if (!props.name || props.name.trim().length === 0) {
      throw new AppError('Nome do Treinador é obrigatório.', 400);
    }

    if (!props.email || !EMAIL_REGEX.test(props.email)) {
      throw new AppError('E-mail do Treinador inválido.', 400);
    }

    if (!props.city || props.city.trim().length === 0) {
      throw new AppError('Cidade do Treinador é obrigatória.', 400);
    }

    if (typeof props.password !== 'string') {
      throw new AppError('A senha do Treinador é obrigatória.', 400);
    }

    if (props.role !== undefined && !ROLES.includes(props.role)) {
      throw new AppError('Papel de acesso inválido.', 400);
    }

    this.props = { ...props, role: props.role ?? DEFAULT_ROLE };
  }

  toProps(): Required<TrainerProps> {
    return { ...this.props };
  }

  get id() {
    return this.props.id;
  }
  get name() {
    return this.props.name;
  }
  get email() {
    return this.props.email;
  }
  get city() {
    return this.props.city;
  }
  get password() {
    return this.props.password;
  }
  get role() {
    return this.props.role;
  }

  /** Contas criadas antes da Entrega 3 não têm senha e não podem logar. */
  hasPassword(): boolean {
    return this.props.password.length > 0;
  }

  isAdmin(): boolean {
    return this.props.role === 'ADMIN';
  }
}
