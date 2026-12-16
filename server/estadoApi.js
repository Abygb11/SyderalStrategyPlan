import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

// Contraseña de edición por defecto. Se puede cambiar desde la app
// (queda guardada en el servidor) o definir la variable EDIT_PASSWORD.
const CLAVE_INICIAL = process.env.EDIT_PASSWORD || 'Syderal!PlanEstrategia';

function hashear(clave, sal) {
  return createHash('sha256').update(`${sal}:${clave}`).digest('hex');
}

async function claveCorrecta(almacen, intento) {
  if (typeof intento !== 'string' || !intento) return false;
  const guardada = await almacen.leerClave();
  if (!guardada) return intento === CLAVE_INICIAL;
  const a = Buffer.from(hashear(intento, guardada.sal), 'hex');
  const b = Buffer.from(guardada.hash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Lógica común de la API. `almacen` define dónde se guarda:
 * { leerEstado, guardarEstado, leerClave, guardarClave }.
 * Devuelve { status, body }.
 */
export async function manejarApi(metodo, cuerpo, almacen) {
  if (metodo === 'GET') {
    const estado = await almacen.leerEstado();
    return { status: 200, body: estado || { guardadoEn: 0, canvas: null, datos: null } };
  }
  if (metodo !== 'POST') return { status: 405, body: { error: 'Método no permitido' } };

  const { accion, password } = cuerpo || {};
  if (!(await claveCorrecta(almacen, password))) {
    return { status: 401, body: { error: 'La contraseña no es correcta.' } };
  }

  if (accion === 'verificar') return { status: 200, body: { ok: true } };

  if (accion === 'guardar') {
    const { canvas, datos } = cuerpo;
    if (!Array.isArray(canvas) || !datos || typeof datos !== 'object') {
      return { status: 400, body: { error: 'Datos inválidos.' } };
    }
    const estado = { guardadoEn: Date.now(), canvas, datos };
    await almacen.guardarEstado(estado);
    return { status: 200, body: { ok: true, guardadoEn: estado.guardadoEn } };
  }

  if (accion === 'cambiarClave') {
    const { nueva } = cuerpo;
    if (typeof nueva !== 'string' || nueva.length < 8) {
      return { status: 400, body: { error: 'La nueva contraseña debe tener al menos 8 caracteres.' } };
    }
    const sal = randomBytes(16).toString('hex');
    await almacen.guardarClave({ sal, hash: hashear(nueva, sal) });
    return { status: 200, body: { ok: true } };
  }

  return { status: 400, body: { error: 'Acción desconocida.' } };
}
