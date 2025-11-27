import { Injectable, NestMiddleware } from '@nestjs/common';
import { createProxyMiddleware } from 'http-proxy-middleware';

@Injectable()
export class ProxyMiddleware implements NestMiddleware {
  private readonly services = {
    '/auth/client': 'http://127.0.0.1:3001',
    '/auth/profile': 'http://127.0.0.1:3001',
    '/auth/driver': 'http://localhost:3005',
    '/stores': 'http://localhost:3002',
    '/cart': 'http://localhost:3003',
    '/orders': 'http://localhost:3003',
    '/auth/driver/profile': 'http://localhost:3305',
  };

  use(req: any, res: any, next: () => void) {
    const targetUrl = Object.keys(this.services).find((route) =>
      req.originalUrl.startsWith(route),
    );

    if (targetUrl) {
      const target = this.services[targetUrl];
      console.log(`[Proxy] Redirecionando ${req.originalUrl} -> ${target}`);

      createProxyMiddleware({
        target,
        changeOrigin: true,
        logger: console,
        // --- CORREÇÃO AQUI: (path, req: any) ---
        pathRewrite: (path, req: any) => {
            return req.originalUrl; 
        },
        // ---------------------------------------
        on: { 
            error: (err, req, res: any) => {
                console.error('[Proxy Error]', err);
                if (!res.headersSent) {
                    res.writeHead(502, {
                        'Content-Type': 'application/json',
                    });
                    res.end(JSON.stringify({ message: 'Erro de comunicação com o microserviço', error: err.message }));
                }
            }
        }
      })(req, res, next);
    } else {
      next();
    }
  }
}