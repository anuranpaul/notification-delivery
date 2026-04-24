import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import type { Request } from 'express';

/**
 * Logging interceptor that records request/response timing.
 *
 * ≈ Spring Boot: HandlerInterceptor with preHandle + afterCompletion,
 * or AOP @Around advice. NestJS interceptors wrap the entire route
 * handler execution using RxJS observables.
 *
 * The RxJS pipe(tap()) pattern is the NestJS equivalent of Spring AOP's
 * @Around — you can run code before AND after the handler.
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;
    const startTime = Date.now();

    return next.handle().pipe(
      tap(() => {
        const elapsedMs = Date.now() - startTime;
        this.logger.log(`${method} ${url} — ${elapsedMs}ms`);
      }),
    );
  }
}
