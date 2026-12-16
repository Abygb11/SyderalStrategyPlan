import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { manejarApi } from './server/estadoApi.js';

const ESTADO = fileURLToPath(new URL('./src/data/estado.json', import.meta.url));
const CLAVE = fileURLToPath(new URL('./.clave-dev.json', import.meta.url));

function leerJson(ruta) {
  try { return existsSync(ruta) ? JSON.parse(readFileSync(ruta, 'utf8')) : null; } catch { return null; }
}

// Solo en desarrollo (npm run dev): imita la función de Netlify /api/estado
// y guarda los cambios en src/data/estado.json, que se empaqueta en cada build.
function apiLocal() {
  const almacen = {
    leerEstado: async () => leerJson(ESTADO),
    guardarEstado: async (estado) => writeFileSync(ESTADO, JSON.stringify(estado, null, 2) + '\n'),
    leerClave: async () => leerJson(CLAVE),
    guardarClave: async (clave) => writeFileSync(CLAVE, JSON.stringify(clave) + '\n'),
  };
  return {
    name: 'api-local',
    configureServer(server) {
      server.middlewares.use('/api/estado', (req, res) => {
        let texto = '';
        req.on('data', (chunk) => { texto += chunk; });
        req.on('end', async () => {
          let cuerpo = null;
          try { cuerpo = texto ? JSON.parse(texto) : null; } catch { cuerpo = null; }
          const { status, body } = await manejarApi(req.method, cuerpo, almacen);
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(body));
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
  plugins: [react(), viteSingleFile(), apiLocal()],
  // Evita que escribir estado.json recargue la página en bucle.
  server: { watch: { ignored: ['**/src/data/estado.json', '**/.clave-dev.json'] } },
});
