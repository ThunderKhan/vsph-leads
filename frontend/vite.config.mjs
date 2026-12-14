import {defineConfig} from 'vite';
import {lookup} from 'node:dns/promises';
import {backendOrigin, validDevRequest} from './dev-proxy.mjs';

export default defineConfig(async ({command}) => {
  if (command === 'serve') {
    const addresses = await lookup('localhost', {all:true});
    if (!addresses.length || addresses.some(({address}) => address !== '127.0.0.1' && address !== '::1')) {
      throw new Error('localhost must resolve only to loopback addresses');
    }
  }
  return {
  plugins: [{
    name: 'vsph-local-dev-guard',
    configureServer(server) {
      server.middlewares.use((req,res,next) => {
        if (!validDevRequest(req.rawHeaders,req.method,req.url)) {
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
    host: 'localhost',
    open: 'http://localhost:5173/',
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
  };
});
