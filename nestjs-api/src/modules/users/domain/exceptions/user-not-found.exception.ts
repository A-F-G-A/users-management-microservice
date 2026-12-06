export class UserNotFoundException extends Error {
  constructor(identifier: string) {
    super(`No se encontró un usuario con identificador ${identifier}.`);
    this.name = 'UserNotFoundException';
  }
}
