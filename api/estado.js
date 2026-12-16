import { get, put } from '@vercel/blob';
import { manejarApi } from '../server/estadoApi.js';

// Guarda el estado de la app en Vercel Blob: persiste para siempre
// y es el mismo para todas las personas que abren el sitio.
// Requiere conectar un Blob store al proyecto en Vercel (crea BLOB_READ_WRITE_TOKEN).

// Funciona tanto con stores privados como públicos.
let acceso = process.env.BLOB_ACCESS || 'private';

async function intentarLeer(nombre, tipo) {
  try {
    const resultado = await get(`${nombre}.json`, { access: tipo, useCache: false });
    return resultado && resultado.statusCode === 200 ? resultado : null;
  } catch (error) {
    if (error?.name === 'BlobNotFoundError') return null;
    return { error };
  }
}

async function leer(nombre) {
  // Prueba primero el tipo de acceso conocido y luego el otro.
  const tipos = acceso === 'private' ? ['private', 'public'] : ['public', 'private'];
  let ultimoError = null;
  let errores = 0;
  for (const tipo of tipos) {
    const resultado = await intentarLeer(nombre, tipo);
    if (resultado?.error) { ultimoError = resultado.error; errores += 1; continue; }
    if (resultado) {
      acceso = tipo;
      return new Response(resultado.stream).json();
    }
  }
  if (errores === tipos.length) throw ultimoError;
  return null;
}

async function escribir(nombre, valor) {
  const opciones = () => ({
    access: acceso,
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
    cacheControlMaxAge: 60,
  });
  const cuerpo = JSON.stringify(valor);
  try {
    await put(`${nombre}.json`, cuerpo, opciones());
  } catch (error) {
    if (acceso !== 'private') throw error;
    acceso = 'public';
    await put(`${nombre}.json`, cuerpo, opciones());
  }
}

const almacen = {
  leerEstado: () => leer('estado'),
  guardarEstado: (estado) => escribir('estado', estado),
  leerClave: () => leer('clave'),
  guardarClave: (clave) => escribir('clave', clave),
};

async function responder(req) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: 'Falta conectar el almacenamiento (Vercel Blob) al proyecto en Vercel.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  let cuerpo = null;
  if (req.method === 'POST') {
    try { cuerpo = await req.json(); } catch { cuerpo = null; }
  }
  try {
    const { status, body } = await manejarApi(req.method, cuerpo, almacen);
    return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: 'Error del servidor al guardar. Inténtalo de nuevo.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}

export const GET = responder;
export const POST = responder;
