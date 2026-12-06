import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';

export interface UserProps {
  id: string;
  nombre: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserUpdate = Partial<Pick<UserProps, 'nombre' | 'email' | 'passwordHash' | 'role' | 'isActive'>>;

export class User {
  private constructor(private readonly props: UserProps) {}

  static create(props: UserProps): User {
    if (!props.id?.trim()) {
      throw new DomainValidationException('El id del usuario es obligatorio.');
    }

    const nombre = props.nombre?.trim() ?? '';
    const email = props.email?.trim().toLowerCase() ?? '';

    if (!nombre) {
      throw new DomainValidationException('El nombre del usuario es obligatorio.');
    }

    if (nombre.length > 120) {
      throw new DomainValidationException('El nombre no puede superar 120 caracteres.');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new DomainValidationException('El correo electrónico no es válido.');
    }

    if (!props.passwordHash?.trim()) {
      throw new DomainValidationException('El hash de contraseña es obligatorio.');
    }

    if (!Object.values(UserRole).includes(props.role)) {
      throw new DomainValidationException('El rol del usuario no es válido.');
    }

    if (typeof props.isActive !== 'boolean') {
      throw new DomainValidationException('El estado del usuario debe ser booleano.');
    }

    if (!(props.createdAt instanceof Date) || Number.isNaN(props.createdAt.getTime())) {
      throw new DomainValidationException('La fecha de creación del usuario no es válida.');
    }

    if (!(props.updatedAt instanceof Date) || Number.isNaN(props.updatedAt.getTime())) {
      throw new DomainValidationException('La fecha de actualización del usuario no es válida.');
    }

    return new User({
      ...props,
      nombre,
      email,
    });
  }




  update(changes: UserUpdate, updatedAt = new Date()): User {
    return User.create({ ...this.props, ...changes, id: this.props.id, createdAt: this.props.createdAt, updatedAt });
  }

  toPrimitives(): UserProps { return { ...this.props }; }
  get id(): string { return this.props.id; }
  get nombre(): string { return this.props.nombre; }
  get email(): string { return this.props.email; }
  get passwordHash(): string { return this.props.passwordHash; }
  get role(): UserRole { return this.props.role; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
