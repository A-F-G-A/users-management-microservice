import { CanActivate, ExecutionContext, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import type { Request } from 'express';

interface RateWindow { count: number; resetAt: number }

/** Basic per-process limiter for the public login endpoint. Use a shared store when horizontally scaling. */
@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly windows = new Map<string, RateWindow>();
  private readonly limit = 10;
  private readonly windowMs = 60_000;

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const key = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    const now = Date.now();
    const current = this.windows.get(key);
    const window = !current || current.resetAt <= now
      ? { count: 0, resetAt: now + this.windowMs }
      : current;

    window.count += 1;
    this.windows.set(key, window);

    if (this.windows.size > 10_000) {
      for (const [ip, item] of this.windows) {
        if (item.resetAt <= now) this.windows.delete(ip);
      }
    }

    if (window.count > this.limit) {
      throw new HttpException('Demasiados intentos. Intente nuevamente en un minuto.', HttpStatus.TOO_MANY_REQUESTS);
    }
    return true;
  }
}
