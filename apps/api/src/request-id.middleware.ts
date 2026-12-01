import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';

/**
 * Propagates the edge-chain request id (or mints one) so one request is
 * traceable across caddy → gateway → api logs (E11 groundwork).
 */
@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const incoming = req.headers['x-request-id'];
    const id = typeof incoming === 'string' && incoming.length > 0 && incoming.length < 128
      ? incoming
      : randomUUID();
    req.headers['x-request-id'] = id;
    res.setHeader('x-request-id', id);
    const started = Date.now();
    res.on('finish', () => {
      // structured JSON access log — one request traceable across the proxy chain by id
      console.log(JSON.stringify({
        ts: new Date().toISOString(), level: 'info', msg: 'http_request',
        requestId: id, method: req.method, path: req.originalUrl ?? req.url,
        status: res.statusCode, durationMs: Date.now() - started,
        ip: req.ip, ua: (req.headers['user-agent'] ?? '').slice(0, 80)
      }));
    });
    next();
  }
}
