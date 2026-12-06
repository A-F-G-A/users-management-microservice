export class DuplicateImeiException extends Error {
  constructor(imei: string) {
    super(`Ya existe un celular registrado con el IMEI ${imei}.`);
    this.name = 'DuplicateImeiException';
  }
}
