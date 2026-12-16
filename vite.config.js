import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  // Rutas relativas: permiten abrir la build desde cualquier carpeta o subruta.
  base: './',
  // Empaqueta todo (JS y CSS) dentro de un solo index.html,
  // para que también abra con doble clic (file://) sin servidor.
  plugins: [react(), viteSingleFile()],
});