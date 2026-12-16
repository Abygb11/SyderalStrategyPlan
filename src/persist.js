import SEED from './data/estado.json';

export { SEED };

const API = './api/estado';

// Si se abre el archivo con doble clic (file://) no hay servidor:
// en ese caso los cambios solo quedan en este navegador.
export const sinServidor = window.location.protocol === 'file:';

async function pedir(cuerpo) {
  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(json.error || 'No se pudo conectar con el servidor.');
    error.status = res.status;
    throw error;
  }
  return json;
}

// Lee los datos guardados en el servidor (los mismos para todos).
export async function cargarDelServidor() {
  if (sinServidor) return null;
  const res = await fetch(API, { cache: 'no-store' });
  if (!res.ok) throw new Error('No se pudo leer el servidor.');
  return res.json();
}

export const verificarClave = (password) => pedir({ accion: 'verificar', password });
export const guardarEnServidor = (password, canvas, datos) => pedir({ accion: 'guardar', password, canvas, datos });
export const cambiarClave = (password, nueva) => pedir({ accion: 'cambiarClave', password, nueva });
