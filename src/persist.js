import SEED from './data/estado.json';

export { SEED };

// En desarrollo (npm run dev) cada cambio se escribe en src/data/estado.json,
// que es el archivo base del proyecto. Ese archivo se empaqueta en cada build.
let timer;
export function guardarEnRaiz(canvas, datos) {
  if (!import.meta.env.DEV) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    fetch('/__guardar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guardadoEn: Date.now(), canvas, datos }),
    }).catch(() => {});
  }, 400);
}
