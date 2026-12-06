import { Injectable } from '@nestjs/common';
import bcrypt from 'bcrypt';
import type { PasswordHasherPort } from '../../application/ports/password-hasher.port.js';

@Injectable()
export class BcryptPasswordHasher implements PasswordHasherPort {
  private readonly saltRounds = 12;

  hash(plainText: string): Promise<string> {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  compare(plainText: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plainText, hash);
  }
}
