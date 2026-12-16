import { getStore } from '@netlify/blobs';
import { manejarApi } from '../../server/estadoApi.js';

// Guarda el estado de la app en Netlify Blobs: persiste para siempre
// y es el mismo para todas las personas que abren el sitio.
export default async (req) => {
  const store = getStore({ name: 'syderal', consistency: 'strong' });
  const almacen = {
    leerEstado: () => store.get('estado', { type: 'json' }),
    guardarEstado: (estado) => store.setJSON('estado', estado),
    leerClave: () => store.get('clave', { type: 'json' }),
    guardarClave: (clave) => store.setJSON('clave', clave),
  };

  let cuerpo = null;
  if (req.method === 'POST') {
    try { cuerpo = await req.json(); } catch { cuerpo = null; }
  }

  const { status, body } = await manejarApi(req.method, cuerpo, almacen);
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
};

export const config = { path: '/api/estado' };
