import { randomUUID } from 'node:crypto';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';
import { User } from '../../domain/entities/user.entity.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { UserNotFoundException } from '../../domain/exceptions/user-not-found.exception.js';
import { UserAlreadyExistsException } from '../../domain/exceptions/user-already-exists.exception.js';
import { USER_REPOSITORY, type UserRepositoryPort } from '../ports/user.repository.port.js';
import { PASSWORD_HASHER, type PasswordHasherPort } from '../ports/password-hasher.port.js';
import type { UsersUseCases, CreateUserInput, UpdateUserInput } from '../ports/input/users.use-cases.js';

@Injectable()
export class UsersService implements OnModuleInit, UsersUseCases {
  private dummyPasswordHash = '';

  constructor(
    @Inject(USER_REPOSITORY) private readonly repository: UserRepositoryPort,
    @Inject(PASSWORD_HASHER) private readonly passwordHasher: PasswordHasherPort,
  ) {}

  async onModuleInit(): Promise<void> {
    this.dummyPasswordHash = await this.passwordHasher.hash(randomUUID());
  }

  async create(input: CreateUserInput, forceRole?: UserRole): Promise<User> {
    this.assertPasswordLength(input.password);
    const email = input.email.trim().toLowerCase();
    if (await this.repository.findByEmail(email)) {
      throw new UserAlreadyExistsException(email);
    }

    const role = forceRole ?? input.role ?? UserRole.USER;
    const now = new Date();
    const user = User.create({
      id: randomUUID(),
      nombre: input.nombre,
      email,
      passwordHash: await this.passwordHasher.hash(input.password),
      role,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    });

    return this.repository.create(user);
  }

  async authenticate(email: string, password: string): Promise<User | null> {
    // bcrypt only processes the first 72 bytes; reject longer inputs to avoid truncation ambiguity.
    if (Buffer.byteLength(password, 'utf8') > 72) return null;
    const user = await this.repository.findByEmail(email.trim().toLowerCase());
    const hash = user?.passwordHash ?? this.dummyPasswordHash;
    const matches = await this.passwordHasher.compare(password, hash);
    if (!user || !user.isActive || !matches) return null;
    return user;
  }

  async findAll(): Promise<User[]> {
    return this.repository.findAll();
  }

  async findById(id: string): Promise<User> {
    const user = await this.repository.findById(id);
    if (!user) throw new UserNotFoundException(id);
    return user;
  }

  async update(id: string, input: UpdateUserInput): Promise<User> {
    const current = await this.findById(id);
    const changes: Partial<Pick<ReturnType<User['toPrimitives']>, 'nombre' | 'email' | 'passwordHash' | 'role' | 'isActive'>> = {};

    if (input.nombre !== undefined) changes.nombre = input.nombre;
    if (input.email !== undefined) {
      if (typeof input.email !== 'string') {
        throw new DomainValidationException('El correo electrónico debe ser texto.');
      }
      const normalizedEmail = input.email.trim().toLowerCase();
      const existing = await this.repository.findByEmail(normalizedEmail);
      if (existing && existing.id !== id) throw new UserAlreadyExistsException(normalizedEmail);
      changes.email = normalizedEmail;
    }
    if (input.password !== undefined) {
      this.assertPasswordLength(input.password);
      changes.passwordHash = await this.passwordHasher.hash(input.password);
    }
    if (input.role !== undefined) {
      if (!Object.values(UserRole).includes(input.role)) {
        throw new DomainValidationException('El rol del usuario no es válido.');
      }
      changes.role = input.role;
    }
    if (input.isActive !== undefined) changes.isActive = input.isActive;

    if (Object.keys(changes).length === 0) {
      throw new DomainValidationException('Debe proporcionar al menos un campo para actualizar.');
    }

    const updated = current.update(changes);
    const result = await this.repository.update(id, updated.toPrimitives());
    if (!result) throw new UserNotFoundException(id);
    return result;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) throw new UserNotFoundException(id);
  }

  private assertPasswordLength(password: string): void {
    if (typeof password !== 'string' || password.length < 10) {
      throw new DomainValidationException('La contraseña debe contener al menos 10 caracteres.');
    }
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new DomainValidationException('La contraseña no puede superar 72 bytes UTF-8 por compatibilidad con bcrypt.');
    }
  }

  async bootstrapAdmin(email: string, password: string): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await this.repository.findByEmail(normalizedEmail);
    if (existing) {
      if (existing.role !== UserRole.ADMIN) {
        throw new Error('ADMIN_EMAIL ya existe con rol USER; no se elevarán privilegios automáticamente.');
      }
      return;
    }
    await this.create({ nombre: 'Administrador de prueba', email: normalizedEmail, password, role: UserRole.ADMIN }, UserRole.ADMIN);
  }
}
