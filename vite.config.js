import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const ESTADO = fileURLToPath(new URL('./src/data/estado.json', import.meta.url));

// Solo en desarrollo: recibe los cambios de la app y los escribe en el proyecto raíz.
function guardarEstado() {
  return {
    name: 'guardar-estado',
    configureServer(server) {
      server.middlewares.use('/__guardar', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return; }
        let body = '';
        req.on('data', (chunk) => { body += chunk; });
        req.on('end', () => {
          try {
            writeFileSync(ESTADO, JSON.stringify(JSON.parse(body), null, 2) + '\n');
            res.statusCode = 204;
          } catch {
            res.statusCode = 400;
          }
          res.end();
        });
      });
    },
  };
}

export default defineConfig({
  // Rutas relativas: permiten abrir la build desde cualquier carpeta o subruta.
  base: './',
  // Empaqueta todo (JS y CSS) dentro de un solo index.html,
  // para que también abra con doble clic (file://) sin servidor.
  plugins: [react(), viteSingleFile(), guardarEstado()],
  // Evita que escribir estado.json recargue la página en bucle.
  server: { watch: { ignored: ['**/src/data/estado.json'] } },
});
