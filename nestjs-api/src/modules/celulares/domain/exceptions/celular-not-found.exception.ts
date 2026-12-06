export class CelularNotFoundException extends Error {
  constructor(identifier: string) {
    super(`No se encontró un celular con identificador ${identifier}.`);
    this.name = 'CelularNotFoundException';
  }
}
