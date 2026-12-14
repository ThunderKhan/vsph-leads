import {defineConfig} from 'vite';
import {backendOrigin, validDevRequest} from './dev-proxy.mjs';

export default defineConfig({
  plugins: [{
    name: 'vsph-local-dev-guard',
    configureServer(server) {
      server.middlewares.use((req,res,next) => {
        if (!validDevRequest(req.rawHeaders)) {
          res.statusCode = 403;
          res.setHeader('Content-Type','text/plain; charset=utf-8');
          res.end('Local development Host and Origin required');
          return;
        }
        next();
      });
    }
  }],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    cors: false,
    proxy: {
      '^/api(?:/|$)': {
        target: backendOrigin,
        changeOrigin: true,
        configure(proxy) {
          proxy.on('proxyReq', (outgoing, incoming) => {
            // Only a matching local origin was admitted by the middleware.
            // Do not synthesize Origin for requests that did not have one.
            if (incoming.headers.origin) outgoing.setHeader('Origin',backendOrigin);
          });
        }
      }
    }
  }
});
