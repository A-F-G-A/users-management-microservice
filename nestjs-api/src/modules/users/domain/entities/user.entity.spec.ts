import { User, type UserProps } from './user.entity.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';

const now = new Date('2026-12-05T12:00:00.000Z');
const userProps: UserProps = {
  id: 'f6bc50ac-641b-4fe8-9a9d-2cc1f97e9e73',
  nombre: 'Usuario de prueba',
  email: 'prueba@example.com',
  passwordHash: '$2b$12$not-a-real-hash-for-domain-tests',
  role: UserRole.USER,
  isActive: true,
  createdAt: now,
  updatedAt: now,
};

describe('User domain entity', () => {
  it('normalizes email and trims the user name', () => {
    const user = User.create({ ...userProps, nombre: '  Usuario  ', email: ' TEST@EXAMPLE.COM ' });
    expect(user.nombre).toBe('Usuario');
    expect(user.email).toBe('test@example.com');
  });

  it('rejects an invalid email', () => {
    expect(() => User.create({ ...userProps, email: 'invalid' })).toThrow(DomainValidationException);
  });

  it('rejects an empty name', () => {
    expect(() => User.create({ ...userProps, nombre: '  ' })).toThrow(DomainValidationException);
  });

  it('preserves identity and creation date when updated', () => {
    const user = User.create(userProps);
    const updatedAt = new Date('2026-12-06T12:00:00.000Z');
    const updated = user.update({ nombre: 'Nuevo nombre' }, updatedAt);
    expect(updated.id).toBe(user.id);
    expect(updated.createdAt).toEqual(user.createdAt);
    expect(updated.updatedAt).toEqual(updatedAt);
    expect(updated.nombre).toBe('Nuevo nombre');
  });
});
