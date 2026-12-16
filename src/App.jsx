import { useEffect, useRef, useState } from 'react';
import { descargarInforme } from './informePdf.js';
import { SEED, sinServidor, cargarDelServidor, verificarClave, guardarEnServidor, cambiarClave } from './persist.js';
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings2,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';

const STORAGE_KEYS = {
  canvas: 'syderal-lean-canvas-homy',
  legacy: 'syderal-homy-datos:v2',
  savedAt: 'syderal-guardado-en',
};
const SIM_DEFAULTS = {
  a_c0: 16, // clientes reales del informe
  a_arpa: 6900, // ₡34.504 pedidos por cliente × 20 % de comisión supuesta
  a_mg: 70,
  a_ch: 18.8, // 3 de 16 clientes cancelaron y no volvieron
  a_nw: 16,
  a_cac: 5000,
  a_fx: 300000,
  sal: 450000,
  ev: 4,
  es: 1.5,
  ed: 1500,
};

const INITIAL_CANVAS = [
  {
    id: 'problem',
    title: 'Problema',
    description: 'Los retos más importantes que enfrenta el cliente.',
    accent: '#e77b63',
    metrics: [
      { id: 'm1', title: 'Plata perdida', value: '₡516.430', trend: '93,5 %' },
      { id: 'm2', title: 'Espera acumulada', value: '351 d 19 h', trend: '25 d 3 h prom.' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Embudo de la solicitud (22 reales)',
        type: 'bar',
        labels: ['Creada', 'Precio IA', 'Aviso', 'Oferta', 'Servicio', 'Pago app'],
        values: [22, 22, 4, 1, 1, 0],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Dónde se pierde la plata',
        headers: ['Estado', 'Solicitudes', 'Plata'],
        rows: [
          ['Canceladas', '10', '₡229.358'],
          ['Estancadas (abiertas)', '11', '₡287.072'],
          ['Completada', '1', '₡35.640'],
        ],
      },
    ],
  },
  {
    id: 'segments',
    title: 'Segmentos de clientes',
    description: 'Personas y organizaciones a las que servimos.',
    accent: '#5e8fd7',
    metrics: [
      { id: 'm1', title: 'Clientes reales', value: '16', trend: '4 recurrentes' },
      { id: 'm2', title: 'Técnicos disponibles', value: '63', trend: 'de 87 registrados' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Qué le pasó a cada cliente',
        type: 'bar',
        labels: ['Solo estancadas', 'Solo canceladas', 'Canc. y estanc.', 'Completó'],
        values: [9, 4, 2, 1],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Demanda vs. cobertura por provincia',
        headers: ['Provincia', 'Solicitudes', 'Técnicos disp.'],
        rows: [
          ['San José', '12', '27'],
          ['Cartago', '5', '10'],
          ['Puntarenas', '2', '4'],
          ['Alajuela', '1', '11'],
          ['Heredia', '1', '6'],
          ['Guanacaste', '1', '3'],
        ],
      },
    ],
  },
  {
    id: 'value',
    title: 'Propuesta de valor única',
    description: 'La razón clara por la que elegirán nuestra solución.',
    accent: '#896bd0',
    metrics: [
      { id: 'm1', title: 'Precio calculado por la IA', value: '22 de 22', trend: '< 1 min' },
      { id: 'm2', title: 'Precio promedio de la IA', value: '₡25.094', trend: 'US$56' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Solicitudes por rango de precio de la IA',
        type: 'bar',
        labels: ['< 15 mil', '15–20 mil', '20–25 mil', '25–35 mil', '≥ 35 mil'],
        values: [3, 4, 11, 1, 3],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Distribución del precio de la IA',
        headers: ['Medida', 'Precio'],
        rows: [
          ['Mínimo', '₡6.668'],
          ['Percentil 25', '₡17.722'],
          ['Mediana', '₡21.407'],
          ['Percentil 75', '₡23.864'],
          ['Máximo', '₡88.965'],
        ],
      },
    ],
  },
  {
    id: 'solution',
    title: 'Solución',
    description: 'Las funciones principales que resuelven el problema.',
    accent: '#42a58a',
    metrics: [
      { id: 'm1', title: 'Avisos de trabajo leídos', value: '90 %', trend: '19 de 21' },
      { id: 'm2', title: 'Técnicos con pagos activos', value: '2 de 87', trend: '2,3 %' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Técnicos: de registrados a oferta',
        type: 'bar',
        labels: ['Registrados', 'Disponibles', 'Con aviso', 'Leyeron', 'Ofertaron'],
        values: [87, 63, 12, 11, 0],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Estado de las funciones clave',
        headers: ['Función', 'Estado'],
        rows: [
          ['Precio calculado por IA', 'Funciona (22 de 22)'],
          ['Precio guardado en la solicitud', 'Falla (0 de 22)'],
          ['Aviso a técnicos', 'Parcial (4 de 22)'],
          ['Pago dentro de la app', 'Sin uso real (0)'],
        ],
      },
    ],
  },
  {
    id: 'channels',
    title: 'Canales',
    description: 'Cómo llegamos a los clientes y entregamos valor.',
    accent: '#dfa94c',
    metrics: [
      { id: 'm1', title: 'Solicitudes con aviso', value: '4 de 22', trend: '18 %' },
      { id: 'm2', title: 'Aviso en solicitud completada', value: '36 seg', trend: 'cuando sale' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Avisos enviados por tipo',
        type: 'bar',
        labels: ['Cuenta verificada', 'Nueva solicitud', 'Cancelada', 'Otros'],
        values: [81, 21, 15, 3],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Avisos a técnicos: enviados vs. leídos',
        headers: ['Aviso', 'Enviados', 'Leídos'],
        rows: [
          ['Cuenta verificada', '81', '33'],
          ['Nueva solicitud disponible', '21', '19'],
          ['Solicitud cancelada', '15', '14'],
        ],
      },
    ],
  },
  {
    id: 'revenue',
    title: 'Flujos de ingresos',
    description: 'Cómo genera ingresos el negocio.',
    accent: '#4caa9b',
    metrics: [
      { id: 'm1', title: 'Plata completada', value: '₡35.640', trend: 'US$80' },
      { id: 'm2', title: 'Ingreso con cierre 50 % y comisión 20 %', value: '₡55.207', trend: 'US$124 · supuesto' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Ingreso de HOMY con comisión supuesta de 20 % (miles de ₡)',
        type: 'bar',
        labels: ['Actual', 'Cierre 30 %', 'Cierre 50 %', 'Cierre 80 %'],
        values: [7.1, 33.1, 55.2, 88.3],
      },
      {
        id: 'g2',
        title: 'Método de pago elegido (22 solicitudes)',
        type: 'bar',
        labels: ['SINPE Móvil', 'Efectivo'],
        values: [15, 7],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Escenarios de ingreso (comisión supuesta)',
        headers: ['Escenario', 'Plata cerrada', 'Comisión 20 %'],
        rows: [
          ['Actual (1 de 22)', '₡35.640', '₡7.128'],
          ['Cierre 30 %', '₡165.621', '₡33.124'],
          ['Cierre 50 %', '₡276.035', '₡55.207'],
          ['Cierre 80 %', '₡441.656', '₡88.331'],
        ],
      },
    ],
  },
  {
    id: 'costs',
    title: 'Estructura de costos',
    description: 'Los costos principales para operar el modelo.',
    accent: '#db785d',
    metrics: [
      { id: 'm1', title: 'Comisión real por servicio', value: 'Por confirmar', trend: 'dato de HOMY' },
      { id: 'm2', title: 'Costo de adquisición', value: 'Por confirmar', trend: 'dato de HOMY' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Costo de oportunidad: plata perdida (miles de ₡)',
        type: 'bar',
        labels: ['Canceladas', 'Estancadas'],
        values: [229.4, 287.1],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Datos pendientes para el business case',
        headers: ['Dato', 'Estado'],
        rows: [
          ['Comisión real por servicio', 'Pendiente de HOMY'],
          ['Costo de adquisición de clientes', 'Pendiente de HOMY'],
        ],
      },
    ],
  },
  {
    id: 'metrics',
    title: 'Métricas clave',
    description: 'Indicadores que muestran si el negocio progresa.',
    accent: '#5b7de2',
    metrics: [
      { id: 'm1', title: 'Conversión', value: '4,5 %', trend: '1 de 22' },
      { id: 'm2', title: 'Cancelaciones en < 10 min', value: '9 de 10', trend: 'mediana 36 seg' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Plata pedida por semana (miles de ₡)',
        type: 'line',
        labels: ['2 nov', '9 nov', '16 nov', '23 nov', '30 nov'],
        values: [304.1, 57.6, 23.9, 63.0, 103.6],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Indicadores del producto',
        headers: ['Indicador', 'Actual', 'Objetivo'],
        rows: [
          ['Solicitudes con aviso', '4 de 22', 'Todas'],
          ['Precio guardado', '0 de 22', '22 de 22'],
          ['Solicitudes con técnico en 30 min', 'Por medir', '80 %'],
          ['Técnicos con pagos activos', '2 de 87', 'Obligatorio'],
        ],
      },
    ],
  },
  {
    id: 'advantage',
    title: 'Ventaja especial',
    description: 'Lo que no se puede copiar o comprar fácilmente.',
    accent: '#6672c9',
    metrics: [
      { id: 'm1', title: 'Técnicos por solicitud', value: '≥ 2', trend: 'en cada provincia' },
      { id: 'm2', title: 'Clientes que insistieron', value: '4 de 16', trend: 'sin respuesta' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Técnicos disponibles por provincia',
        type: 'bar',
        labels: ['San José', 'Alajuela', 'Cartago', 'Heredia', 'Puntarenas', 'Guanacaste', 'Limón'],
        values: [27, 11, 10, 6, 4, 3, 1],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Activos con los que ya cuenta HOMY',
        headers: ['Activo', 'Nivel'],
        rows: [
          ['Técnicos disponibles', '63 de 87'],
          ['Atención a los avisos', '90 % leídos'],
          ['Precio de la IA (P25–P75)', '₡17.722–₡23.864'],
        ],
      },
    ],
  },
];

const CANVAS_CONTENT = {
  problem: {
    legacyKey: 'prob',
    content: 'El 93,5 % de la demanda real se pierde: la IA calcula el precio, pero el monto no se guarda (0 de 22) y solo 4 de 22 solicitudes generan aviso a un técnico.',
    subFields: [{ id: 'alternative', legacyKey: 'alt', title: 'Cómo se manifiesta', value: 'Los clientes cancelan casi de inmediato (9 de 10 en menos de 10 min) o esperan hasta rendirse: las estancadas llevan 29 d 9 h abiertas en promedio.' }],
  },
  segments: {
    legacyKey: 'cus',
    content: 'Clientes que piden servicios técnicos (16 reales, 22 solicitudes, sobre todo en San José y Cartago) y técnicos independientes (87 registrados, 63 disponibles).',
    subFields: [{ id: 'early-adopters', legacyKey: 'ea', title: 'Adoptantes tempranos', value: '4 de 16 clientes volvieron a pedir pese a no recibir respuesta; 68,2 % de las solicitudes eligió SINPE Móvil.' }],
  },
  value: {
    legacyKey: 'uvp',
    content: 'Conecta clientes con técnicos disponibles y calcula con IA el precio del servicio en menos de un minuto (22 de 22 solicitudes).',
    subFields: [{ id: 'high-concept', legacyKey: 'hlc', title: 'Concepto de alto nivel', value: 'Pedir un servicio, ver el precio de la IA y tener un técnico asignado en minutos (el único servicio completado se cerró en 1 h 43 min).' }],
  },
  solution: {
    legacyKey: 'sol',
    content: 'App que recibe la solicitud, calcula el precio con IA, avisa a los técnicos, gestiona oferta, asignación, llegada y pago. Falta guardar el precio y asegurar el aviso.',
    subFields: [],
  },
  channels: {
    legacyKey: 'can',
    content: 'App de HOMY para clientes y técnicos, con avisos de trabajo al técnico. El canal de captación de clientes aún no está medido: falta el costo de adquisición.',
    subFields: [],
  },
  revenue: {
    legacyKey: 'rev',
    content: 'Comisión sobre cada servicio cobrado dentro de la app. La comisión real no se conoce: el informe usa 10, 20 y 30 % supuestos (en pagos de prueba, HOMY retuvo 29,8 %).',
    subFields: [],
  },
  costs: {
    legacyKey: 'cost',
    content: 'El informe no trae costos de operación. Para cerrar el business case HOMY debe compartir su comisión real y su costo de adquisición de clientes.',
    subFields: [],
  },
  metrics: {
    legacyKey: 'met',
    content: 'Conversión, solicitudes con aviso, precio guardado, tiempo hasta tener técnico y plata cerrada, medidos cada semana. Meta propuesta: 80 % con técnico en 30 minutos.',
    subFields: [],
  },
  advantage: {
    legacyKey: 'unf',
    content: 'Oferta de técnicos ya reclutada (63 disponibles, al menos 2 por solicitud en cada provincia con demanda), que leen el 90 % de los avisos, y precios de IA estables.',
    subFields: [],
  },
};

const HOMY_DEFAULTS = {
  empresa: 'HOMY',
  fecha: '15/12/2026',
  version: 'v1',
  fv0: '93,5 %',
  ft0: 'de la plata pedida se perdió: ₡516.430 de ₡552.070 (Informe Dashboard HOMY, 15/12/2026)',
  fv1: '351 d 19 h',
  ft1: 'de espera acumulada de clientes en 14 solicitudes con tiempo medible (Informe Dashboard HOMY)',
  fv2: '0 de 22',
  ft2: 'solicitudes con el monto cotizado guardado; solo 4 generaron aviso a un técnico (Informe Dashboard HOMY)',
};

Object.assign(HOMY_DEFAULTS, Object.fromEntries(Object.entries(SIM_DEFAULTS).map(([key, value]) => [key, String(value)])), {
  cn0: 'Desarrollo y tecnología', cp0: '40',
  cn1: 'Técnicos y soporte', cp1: '20',
  cn2: 'Marketing', cp2: '15',
  cn3: 'Operación', cp3: '15',
  cn4: 'Pagos y comisiones', cp4: '10',
  m_tam: '1700000', md_tam: 'Hogares de Costa Rica (dato de prueba)',
  m_sam: '650000', md_sam: 'Hogares de la Gran Área Metropolitana (dato de prueba)',
  m_som: '5000', md_som: 'Hogares a captar a corto plazo (dato de prueba)',
  n: '2', role: 'sales',
});

const CANVAS_SEED = INITIAL_CANVAS.map((block) => ({
  ...block,
  ...CANVAS_CONTENT[block.id],
}));

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const IMPORT_TOPICS = [
  { id: 'problem', words: ['problema', 'dolor', 'reto', 'necesidad', 'dificultad'] },
  { id: 'segments', words: ['cliente', 'segmento', 'usuario', 'mercado objetivo', 'hogar'] },
  { id: 'value', words: ['propuesta de valor', 'beneficio', 'diferenciador', 'valor único'] },
  { id: 'solution', words: ['solución', 'producto', 'servicio', 'funcionalidad'] },
  { id: 'channels', words: ['canal', 'adquisición', 'marketing', 'distribución'] },
  { id: 'revenue', words: ['ingreso', 'venta', 'precio', 'comisión', 'facturación'] },
  { id: 'costs', words: ['costo', 'coste', 'gasto', 'inversión', 'presupuesto'] },
  { id: 'metrics', words: ['métrica', 'indicador', 'kpi', 'conversión', 'estadística'] },
  { id: 'advantage', words: ['ventaja', 'competencia', 'barrera', 'diferencial'] },
];

function prepareImport(text, currentCanvas, currentData) {
  const lines = text.split(/\r?\n/).map((line) => line.replace(/\s+/g, ' ').trim()).filter((line) => line.length > 18);
  const paragraphs = text.split(/\n+/).map((part) => part.replace(/\s+/g, ' ').trim()).filter((part) => part.length > 25);
  const sections = IMPORT_TOPICS.map((topic) => {
    const matches = paragraphs.map((paragraph) => ({
      paragraph,
      score: topic.words.reduce((score, word) => score + (paragraph.toLowerCase().includes(word) ? 1 : 0), 0),
    })).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    return { ...topic, paragraphs: matches.map((entry) => entry.paragraph) };
  });

  const metricLines = lines.filter((line) => /\d/.test(line)).slice(0, 18);
  const canvas = currentCanvas.map((block) => {
    const section = sections.find((item) => item.id === block.id);
    const paragraphsForBlock = section?.paragraphs || [];
    if (!paragraphsForBlock.length) return block;
    const sectionLines = paragraphsForBlock.flatMap((paragraph) => paragraph.split(/[.!?]\s+/)).filter((line) => /\d/.test(line));
    const metrics = sectionLines.slice(0, 2).map((line) => {
      const number = line.match(/\d[\d.,%]*/)?.[0] || '';
      return { id: createId(), title: line.slice(0, 72), value: number, trend: 'Fuente importada' };
    });
    const numericFacts = sectionLines.slice(0, 6).map((line, index) => ({
      label: line.replace(/\d[\d.,%]*/g, '').replace(/[:–-]+/g, ' ').trim().slice(0, 22) || `Dato ${index + 1}`,
      value: Number((line.match(/\d[\d.,]*/)?.[0] || '0').replace(/,/g, '')) || 0,
    })).filter((fact) => fact.value > 0);
    const charts = numericFacts.length >= 2
      ? [{ id: createId(), title: 'Cifras identificadas en el documento', type: 'bar', labels: numericFacts.map((fact) => fact.label), values: numericFacts.map((fact) => fact.value) }]
      : block.charts;
    return {
      ...block,
      content: paragraphsForBlock.join('\n\n'),
      metrics: metrics.length ? metrics : block.metrics,
      charts,
    };
  });

  const data = { ...currentData };
  const simulationMappings = [
    ['a_c0', /(?:clientes iniciales|clientes actuales|clientes activos)\D{0,30}(\d[\d.,]*)/i],
    ['a_arpa', /(?:ingreso mensual por cliente|arpa|ticket promedio)\D{0,30}(\d[\d.,]*)/i],
    ['a_mg', /(?:margen bruto|margen)\D{0,20}(\d[\d.,]*)\s*%/i],
    ['a_ch', /(?:cancelaci[oó]n|churn)\D{0,20}(\d[\d.,]*)\s*%/i],
    ['a_cac', /(?:cac|costo de adquisici[oó]n)\D{0,30}(\d[\d.,]*)/i],
    ['a_fx', /(?:costos fijos mensuales|gastos fijos mensuales)\D{0,30}(\d[\d.,]*)/i],
    ['sal', /(?:sueldo mensual|salario mensual)\D{0,30}(\d[\d.,]*)/i],
  ];
  simulationMappings.forEach(([key, pattern]) => {
    const match = text.match(pattern);
    if (match) data[key] = match[1].replace(/,/g, '');
  });
  return { canvas, data, mappedSections: sections.filter((section) => section.paragraphs.length).length };
}

async function extractDocumentText(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) return file.text();
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();
  const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const pages = await Promise.all(Array.from({ length: document.numPages }, async (_, index) => {
    const page = await document.getPage(index + 1);
    const content = await page.getTextContent();
    const rows = new Map();
    content.items.forEach((item) => {
      const y = Math.round(item.transform?.[5] || 0);
      rows.set(y, [...(rows.get(y) || []), item.str]);
    });
    return [...rows.entries()].sort((a, b) => b[0] - a[0]).map(([, items]) => items.join(' ')).join('\n');
  }));
  return pages.join('\n');
}

function seedIsNewer() {
  return Boolean(SEED.guardadoEn) && SEED.guardadoEn > (Number(localStorage.getItem(STORAGE_KEYS.savedAt)) || 0);
}

function normalizarDatos(parsed) {
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? { ...HOMY_DEFAULTS, ...parsed }
    : { ...HOMY_DEFAULTS };
}

function normalizarCanvas(parsed) {
  return parsed.map((block) => ({
    ...block,
    content: typeof block.content === 'string' ? block.content : '',
    subFields: Array.isArray(block.subFields) ? block.subFields : [],
    metrics: Array.isArray(block.metrics) ? block.metrics : [],
    charts: Array.isArray(block.charts) ? block.charts : [],
    tables: Array.isArray(block.tables) ? block.tables : [],
  }));
}

function loadLegacyData() {
  try {
    const saved = seedIsNewer() && SEED.datos ? JSON.stringify(SEED.datos) : localStorage.getItem(STORAGE_KEYS.legacy);
    return normalizarDatos(saved ? JSON.parse(saved) : {});
  } catch (error) {
    console.error('No se pudieron leer los datos de negocio guardados.', error);
    return { ...HOMY_DEFAULTS };
  }
}

function loadCanvas() {
  const saved = seedIsNewer() && SEED.canvas ? JSON.stringify(SEED.canvas) : localStorage.getItem(STORAGE_KEYS.canvas);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return normalizarCanvas(parsed);
    } catch (error) {
      console.error('No se pudo leer el Lean Canvas guardado.', error);
    }
  }
  const legacy = loadLegacyData();
  return CANVAS_SEED.map((block) => ({
    ...block,
    content: typeof legacy[block.legacyKey] === 'string'
      ? legacy[block.legacyKey]
      : block.content,
    subFields: block.subFields.map((field) => ({
      ...field,
      value: typeof legacy[field.legacyKey] === 'string'
        ? legacy[field.legacyKey]
        : field.value,
    })),
  }));
}

function MetricChart({ chart, accent, editing, onChange, onDelete }) {
  const safeValues = chart.values.map((value) => Number(value) || 0);
  const max = Math.max(...safeValues, 1);
  const points = safeValues.map((value, index) => ({
    x: 14 + (index * 272) / Math.max(safeValues.length - 1, 1),
    y: 112 - (value / max) * 86,
  }));
  const linePath = points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');

  function updateLabels(value) {
    const labels = value.split(',').map((label) => label.trim()).filter(Boolean);
    const values = labels.map((_, index) => safeValues[index] ?? 0);
    onChange({ ...chart, labels, values });
  }

  function updateValues(value) {
    const values = value.split(',').map((entry) => Number(entry.trim()) || 0);
    const labels = values.map((_, index) => chart.labels[index] || `Dato ${index + 1}`);
    onChange({ ...chart, labels, values });
  }

  return (
    <article className="data-card">
      <div className="data-card-heading">
        {editing ? (
          <input
            aria-label="Nombre del gráfico"
            className="inline-input chart-title-input"
            value={chart.title}
            onChange={(event) => onChange({ ...chart, title: event.target.value })}
          />
        ) : (
          <h3>{chart.title}</h3>
        )}
        {editing && (
          <button className="icon-button danger" onClick={onDelete} aria-label="Eliminar gráfico">
            <Trash2 size={16} />
          </button>
        )}
      </div>
      {editing && (
        <div className="chart-editor">
          <label>
            Tipo
            <select
              value={chart.type}
              onChange={(event) => onChange({ ...chart, type: event.target.value })}
            >
              <option value="bar">Barras</option>
              <option value="line">Línea</option>
            </select>
          </label>
          <label>
            Etiquetas (separadas por comas)
            <input value={chart.labels.join(', ')} onChange={(event) => updateLabels(event.target.value)} />
          </label>
          <label>
            Valores (separados por comas)
            <input value={chart.values.join(', ')} onChange={(event) => updateValues(event.target.value)} />
          </label>
        </div>
      )}
      {chart.values.length > 0 ? (
        <div className="chart-plot">
          <svg viewBox="0 0 300 142" role="img" aria-label={`${chart.title}: gráfico ${chart.type === 'bar' ? 'de barras' : 'de línea'}`}>
            <line x1="10" y1="112" x2="290" y2="112" className="chart-axis" />
            {chart.type === 'bar'
              ? safeValues.map((value, index) => {
                  const barWidth = Math.min(34, 220 / safeValues.length);
                  const gap = 280 / safeValues.length;
                  const height = (value / max) * 82;
                  return (
                    <g key={`${chart.id}-${index}`}>
                      <rect
                        x={14 + index * gap + (gap - barWidth) / 2}
                        y={112 - height}
                        width={barWidth}
                        height={height}
                        rx="5"
                        fill={accent}
                        opacity={0.84}
                      />
                      <text x={14 + index * gap + gap / 2} y="132" textAnchor="middle">
                        {(chart.labels[index] || '').slice(0, 7)}
                      </text>
                    </g>
                  );
                })
              : (
                <>
                  <path d={linePath} fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {points.map((point, index) => (
                    <circle key={`${chart.id}-${index}`} cx={point.x} cy={point.y} r="4" fill={accent} />
                  ))}
                  {chart.labels.map((label, index) => (
                    <text key={`${chart.id}-label-${index}`} x={points[index]?.x} y="132" textAnchor="middle">
                      {(label || '').slice(0, 7)}
                    </text>
                  ))}
                </>
              )}
          </svg>
        </div>
      ) : (
        <p className="empty-note">Agrega valores para mostrar el gráfico.</p>
      )}
    </article>
  );
}

function DataTable({ table, editing, onChange, onDelete }) {
  function updateHeader(index, value) {
    const headers = [...table.headers];
    headers[index] = value;
    onChange({ ...table, headers });
  }

  function updateCell(rowIndex, colIndex, value) {
    const rows = table.rows.map((row) => [...row]);
    rows[rowIndex][colIndex] = value;
    onChange({ ...table, rows });
  }

  function addColumn() {
    onChange({
      ...table,
      headers: [...table.headers, `Columna ${table.headers.length + 1}`],
      rows: table.rows.map((row) => [...row, 'Nuevo dato']),
    });
  }

  function removeColumn(index) {
    if (table.headers.length <= 1) return;
    onChange({
      ...table,
      headers: table.headers.filter((_, columnIndex) => columnIndex !== index),
      rows: table.rows.map((row) => row.filter((_, columnIndex) => columnIndex !== index)),
    });
  }

  return (
    <article className="data-card table-card">
      <div className="data-card-heading">
        {editing ? (
          <input
            aria-label="Nombre de la tabla"
            className="inline-input chart-title-input"
            value={table.title}
            onChange={(event) => onChange({ ...table, title: event.target.value })}
          />
        ) : (
          <h3>{table.title}</h3>
        )}
        {editing && (
          <button className="icon-button danger" onClick={onDelete} aria-label="Eliminar tabla">
            <Trash2 size={16} />
          </button>
        )}
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {table.headers.map((header, index) => (
                <th key={`${table.id}-heading-${index}`}>
                  {editing ? (
                    <input
                      aria-label={`Encabezado ${index + 1}`}
                      value={header}
                      onChange={(event) => updateHeader(index, event.target.value)}
                    />
                  ) : header}
                  {editing && table.headers.length > 1 && (
                    <button className="table-remove-button" onClick={() => removeColumn(index)} aria-label={`Eliminar columna ${header}`}>
                      <X size={12} />
                    </button>
                  )}
                </th>
              ))}
              {editing && <th className="row-action-cell" />}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={`${table.id}-row-${rowIndex}`}>
                {table.headers.map((_, colIndex) => (
                  <td key={`${table.id}-${rowIndex}-${colIndex}`}>
                    {editing ? (
                      <input
                        aria-label={`${table.headers[colIndex]}, fila ${rowIndex + 1}`}
                        value={row[colIndex] ?? ''}
                        onChange={(event) => updateCell(rowIndex, colIndex, event.target.value)}
                      />
                    ) : row[colIndex]}
                  </td>
                ))}
                {editing && (
                  <td className="row-action-cell">
                    <button
                      className="table-remove-button"
                      onClick={() => onChange({ ...table, rows: table.rows.filter((_, index) => index !== rowIndex) })}
                      aria-label={`Eliminar fila ${rowIndex + 1}`}
                    >
                      <X size={14} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && (
        <div className="table-actions">
          <button className="text-button" onClick={() => onChange({ ...table, rows: [...table.rows, table.headers.map(() => 'Nuevo dato')] })}>
            <Plus size={14} /> Fila
          </button>
          <button className="text-button" onClick={addColumn}>
            <Plus size={14} /> Columna
          </button>
        </div>
      )}
    </article>
  );
}

function CanvasDialog({ block, editing, onClose, onBlockChange, onAddMetric, onDeleteMetric, onAddChart, onUpdateChart, onAddTable, onUpdateTable }) {
  function updateBlock(patch) {
    onBlockChange({ ...block, ...patch });
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="canvas-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <header className="dialog-header" style={{ '--block-accent': block.accent }}>
          <div className="dialog-title-group">
            <span className="section-kicker">LEAN CANVAS · DETALLE</span>
            {editing ? (
              <input
                id="dialog-title"
                className="dialog-title-input"
                value={block.title}
                onChange={(event) => updateBlock({ title: event.target.value })}
                aria-label="Nombre del cuadro"
              />
            ) : (
              <h2 id="dialog-title">{block.title}</h2>
            )}
          </div>
          <div className="dialog-header-actions">
            <button className="icon-button on-dark" onClick={onClose} aria-label="Reducir cuadro">
              <Minimize2 size={18} />
            </button>
            <button className="icon-button on-dark" onClick={onClose} aria-label="Cerrar detalle">
              <X size={19} />
            </button>
          </div>
          {editing ? (
            <textarea
              className="dialog-description-input"
              value={block.description}
              onChange={(event) => updateBlock({ description: event.target.value })}
              aria-label="Descripción del cuadro"
              rows={2}
            />
          ) : (
            <p>{block.description}</p>
          )}
        </header>

        <div className="dialog-content">
          <section className="canvas-answer-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">LEAN CANVAS</span>
                <h3>Hipótesis y respuesta</h3>
              </div>
              {editing && (
                <button
                  className="secondary-button"
                  onClick={() => updateBlock({
                    subFields: [...block.subFields, { id: createId(), title: 'Nuevo campo', value: '' }],
                  })}
                >
                  <Plus size={15} /> Agregar campo
                </button>
              )}
            </div>
            {editing ? (
              <textarea
                className="canvas-content-editor"
                value={block.content}
                onChange={(event) => updateBlock({ content: event.target.value })}
                aria-label={`Contenido de ${block.title}`}
                rows={4}
              />
            ) : (
              <p className="canvas-answer">{block.content || 'Aún no hay contenido. Activa la edición para agregarlo.'}</p>
            )}
            {block.subFields.length > 0 && (
              <div className="subfield-grid">
                {block.subFields.map((field) => (
                  <div className="subfield-card" key={field.id}>
                    <div className="subfield-heading">
                      {editing ? (
                        <input
                          className="inline-input"
                          aria-label="Nombre del campo"
                          value={field.title}
                          onChange={(event) => updateBlock({
                            subFields: block.subFields.map((item) => item.id === field.id ? { ...item, title: event.target.value } : item),
                          })}
                        />
                      ) : <strong>{field.title}</strong>}
                      {editing && (
                        <button
                          className="icon-button danger"
                          onClick={() => updateBlock({ subFields: block.subFields.filter((item) => item.id !== field.id) })}
                          aria-label={`Eliminar campo ${field.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                    {editing ? (
                      <textarea
                        value={field.value}
                        aria-label={`Contenido de ${field.title}`}
                        onChange={(event) => updateBlock({
                          subFields: block.subFields.map((item) => item.id === field.id ? { ...item, value: event.target.value } : item),
                        })}
                        rows={2}
                      />
                    ) : (
                      <p>{field.value || 'Sin contenido todavía.'}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="metrics-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">DATOS DE SEGUIMIENTO</span>
                <h3>Métricas clave</h3>
              </div>
              {editing && (
                <button className="secondary-button" onClick={onAddMetric}>
                  <Plus size={15} /> Agregar métrica
                </button>
              )}
            </div>
            {block.metrics.length ? (
              <div className="metric-grid">
                {block.metrics.map((metric) => (
                  <article className="metric-card" key={metric.id}>
                    {editing ? (
                      <button className="metric-delete icon-button danger" onClick={() => onDeleteMetric(metric.id)} aria-label={`Eliminar ${metric.title}`}>
                        <Trash2 size={15} />
                      </button>
                    ) : null}
                    {editing ? (
                      <>
                        <input
                          className="metric-label-input"
                          aria-label="Nombre de la métrica"
                          value={metric.title}
                          onChange={(event) => onBlockChange({
                            ...block,
                            metrics: block.metrics.map((item) => item.id === metric.id ? { ...item, title: event.target.value } : item),
                          })}
                        />
                        <input
                          className="metric-value-input"
                          aria-label="Valor de la métrica"
                          value={metric.value}
                          onChange={(event) => onBlockChange({
                            ...block,
                            metrics: block.metrics.map((item) => item.id === metric.id ? { ...item, value: event.target.value } : item),
                          })}
                        />
                        <input
                          className="metric-trend-input"
                          aria-label="Tendencia de la métrica"
                          value={metric.trend}
                          onChange={(event) => onBlockChange({
                            ...block,
                            metrics: block.metrics.map((item) => item.id === metric.id ? { ...item, trend: event.target.value } : item),
                          })}
                        />
                      </>
                    ) : (
                      <>
                        <span className="metric-label">{metric.title}</span>
                        <strong>{metric.value}</strong>
                        <span className="metric-trend"><TrendingUp size={13} /> {metric.trend}</span>
                      </>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <p className="empty-note">Todavía no hay métricas en este cuadro.</p>
            )}
          </section>

          <section className="data-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">ANÁLISIS</span>
                <h3>Gráficos</h3>
              </div>
              {editing && (
                <button className="secondary-button" onClick={onAddChart}>
                  <Plus size={15} /> Agregar gráfico
                </button>
              )}
            </div>
            {block.charts.length ? (
              <div className="data-grid">
                {block.charts.map((chart) => (
                  <MetricChart
                    key={chart.id}
                    chart={chart}
                    accent={block.accent}
                    editing={editing}
                    onChange={(nextChart) => onUpdateChart(chart.id, nextChart)}
                    onDelete={() => onBlockChange({ ...block, charts: block.charts.filter((item) => item.id !== chart.id) })}
                  />
                ))}
              </div>
            ) : (
              <p className="empty-note">Todavía no hay gráficos en este cuadro.</p>
            )}
          </section>

          <section className="data-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">INFORMACIÓN DETALLADA</span>
                <h3>Tablas</h3>
              </div>
              {editing && (
                <button className="secondary-button" onClick={onAddTable}>
                  <Plus size={15} /> Agregar tabla
                </button>
              )}
            </div>
            {block.tables.length ? (
              <div className="data-grid table-grid">
                {block.tables.map((table) => (
                  <DataTable
                    key={table.id}
                    table={table}
                    editing={editing}
                    onChange={(nextTable) => onUpdateTable(table.id, nextTable)}
                    onDelete={() => onBlockChange({ ...block, tables: block.tables.filter((item) => item.id !== table.id) })}
                  />
                ))}
              </div>
            ) : (
              <p className="empty-note">Todavía no hay tablas en este cuadro.</p>
            )}
          </section>
        </div>
      </section>
    </div>
  );
}

function UnlockDialog({ onClose, onUnlock }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);
  const [checking, setChecking] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (!password) {
      setError('Escribe la contraseña.');
      return;
    }
    setChecking(true);
    const message = await onUnlock(password);
    setChecking(false);
    if (message) setError(message);
  }

  return (
    <div className="dialog-backdrop settings-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="password-dialog" onSubmit={submit}>
        <div className="password-dialog-heading">
          <div className="settings-icon"><LockKeyhole size={19} /></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <span className="section-kicker">MODO EDICIÓN</span>
        <h2>Ingresa la contraseña</h2>
        <p>Para editar el plan de estrategia necesitas la contraseña. Los cambios se guardan para todos.</p>
        <label className="login-label" htmlFor="edit-password">Contraseña</label>
        <div className="password-field">
          <LockKeyhole size={17} />
          <input
            id="edit-password"
            type={visible ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Escribe tu contraseña"
            autoComplete="current-password"
            autoFocus
          />
          <button
            className="password-toggle"
            type="button"
            onClick={() => setVisible((current) => !current)}
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={checking}>
          <Settings2 size={16} /> {checking ? 'Verificando…' : 'Empezar a editar'}
        </button>
      </form>
    </div>
  );
}

function PasswordDialog({ onClose, onSave }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (next.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (next !== confirm) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }
    setSaving(true);
    const message = await onSave(current, next);
    setSaving(false);
    if (message) setError(message);
  }

  return (
    <div className="dialog-backdrop settings-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="password-dialog" onSubmit={submit}>
        <div className="password-dialog-heading">
          <div className="settings-icon"><KeyRound size={19} /></div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>
        <span className="section-kicker">SEGURIDAD</span>
        <h2>Actualizar contraseña</h2>
        <p>Cambia la contraseña que se pide para editar.</p>
        <label>Contraseña actual<input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} autoComplete="current-password" /></label>
        <label>Nueva contraseña<input type="password" value={next} onChange={(event) => setNext(event.target.value)} autoComplete="new-password" /></label>
        <label>Confirmar nueva contraseña<input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit" disabled={saving}><Check size={16} /> {saving ? 'Guardando…' : 'Guardar contraseña'}</button>
      </form>
    </div>
  );
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-CR', {
    style: 'currency',
    currency: 'CRC',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function numericValue(source, key) {
  const value = Number.parseFloat(String(source[key] ?? SIM_DEFAULTS[key] ?? 0).replace(',', '.'));
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function SummaryPage({ canvas, data, editing, onChange, onNavigate }) {
  const locked = !editing;
  const filled = canvas.filter((block) => block.content.trim()).length;
  const clients = numericValue(data, 'a_c0');
  const arpa = numericValue(data, 'a_arpa');
  const margin = numericValue(data, 'a_mg') / 100;
  const churn = numericValue(data, 'a_ch') / 100;
  const cac = numericValue(data, 'a_cac');
  const costValues = Array.from({ length: 5 }, (_, index) => numericValue(data, `cp${index}`));
  const costTotal = costValues.reduce((total, value) => total + value, 0);
  const tam = numericValue(data, 'm_tam');

  function field(key, label, placeholder = '', type = 'text') {
    return (
      <label className="summary-field" key={key}>
        <span>{label}</span>
        <input
          type={type}
          value={data[key] ?? ''}
          placeholder={placeholder}
          disabled={locked}
          onChange={(event) => onChange(key, event.target.value)}
        />
      </label>
    );
  }

  return (
    <div className="summary-page">
      <div className="page-heading">
        <div className="page-heading-copy">
          <div className="page-eyebrow"><span className="live-dot" /> PANEL DE CONTROL</div>
          <h1>Resumen</h1>
          <p>Vista general del negocio y de los supuestos de la simulación.</p>
        </div>
      </div>

      <section className="summary-profile">
        <div className="summary-profile-fields">
          {field('empresa', 'Nombre del negocio', 'Escribe el nombre del negocio')}
          <div className="summary-field-pair">
            {field('fecha', 'Fecha', 'dd/mm/aaaa')}
            {field('version', 'Versión', 'v1')}
          </div>
          <div className="summary-value-proposition">
            <span>Propuesta única de valor</span>
            <p>{canvas.find((block) => block.id === 'value')?.content || 'Aún sin definir. Complétala en el cuadro de propuesta de valor.'}</p>
          </div>
        </div>
        <div className="summary-progress">
          <div>
            <h2>Avance del Lean Canvas</h2>
            <p>{filled} de {canvas.length} cuadros con contenido</p>
          </div>
          <div className="progress-segments" aria-label={`${filled} cuadros completos de ${canvas.length}`}>
            {canvas.map((block, index) => (
              <span
                key={block.id}
                className={block.content.trim() ? 'complete' : ''}
                title={block.title}
                style={{ '--segment-index': index }}
              />
            ))}
          </div>
          <p className="summary-pending">{filled === canvas.length ? 'Los cuadros tienen contenido.' : `${canvas.length - filled} cuadros pendientes de completar.`}</p>
          <button className="primary-button" onClick={() => onNavigate('canvas')}>
            Ir al Lean Canvas <ChevronRight size={16} />
          </button>
        </div>
      </section>

      <section className="summary-kpis">
        <article><span>Clientes iniciales</span><strong>{new Intl.NumberFormat('es-MX').format(clients)}</strong><small>Supuesto de partida</small></article>
        <article><span>Ingreso mensual</span><strong>{formatCurrency(clients * arpa)}</strong><small>{formatCurrency(arpa)} por cliente</small></article>
        <article><span>LTV : CAC</span><strong>{churn > 0 && cac > 0 ? `${((arpa * margin) / churn / cac).toFixed(1)}×` : '—'}</strong><small>Referencia habitual: 3 o más</small></article>
        <article><span>Recuperar el CAC</span><strong>{arpa * margin > 0 ? `${(cac / (arpa * margin)).toFixed(1)} meses` : '—'}</strong><small>Referencia habitual: menos de 12 meses</small></article>
      </section>
      <div className="summary-note"><span>Datos de prueba</span> Basados en el informe de HOMY (16 clientes reales, 3 cancelaron y no volvieron, ₡34.504 pedidos por cliente). Comisión del 20 %, CAC, margen, sueldos, costos y mercado son supuestos a confirmar con HOMY; se editan en Simulación.</div>

      <div className="summary-two-column">
        <section className="summary-panel">
          <header><h2>Estructura de costos</h2><p>Reparte el 100% del gasto mensual por categoría.</p></header>
          <div className="cost-stack">
            {costValues.map((value, index) => (
              <span key={index} style={{ width: `${Math.min(value, 100)}%`, background: `var(--cost-${index})` }} />
            ))}
          </div>
          <div className="cost-editor">
            {costValues.map((value, index) => (
              <div className="cost-editor-row" key={index}>
                <i style={{ background: `var(--cost-${index})` }} />
                <input
                  aria-label={`Categoría de costo ${index + 1}`}
                  value={data[`cn${index}`] ?? ''}
                  placeholder={`Categoría ${index + 1}`}
                  disabled={locked}
                  onChange={(event) => onChange(`cn${index}`, event.target.value)}
                />
                <label><input
                  aria-label={`Porcentaje ${index + 1}`}
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={data[`cp${index}`] ?? ''}
                  disabled={locked}
                  onChange={(event) => onChange(`cp${index}`, event.target.value)}
                /><span>%</span></label>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total asignado: {costTotal.toFixed(1)}%</span>
            <strong className={Math.round(costTotal * 10) === 1000 ? 'status-good' : 'status-warning'}>
              {costTotal === 0 ? 'Sin datos' : Math.round(costTotal * 10) === 1000 ? 'Completo' : costTotal < 100 ? `Falta ${(100 - costTotal).toFixed(1)}%` : `Excede en ${(costTotal - 100).toFixed(1)}%`}
            </strong>
          </div>
        </section>

        <section className="summary-panel">
          <header><h2>Tamaño de mercado</h2><p>Cantidad de clientes posibles en cada nivel.</p></header>
          {[
            ['tam', 'TAM · Mercado total', 'Todos los clientes posibles'],
            ['sam', 'SAM · Mercado alcanzable', 'Los que puedes atender'],
            ['som', 'SOM · Mercado objetivo', 'Los que captarás a corto plazo'],
          ].map(([key, title, placeholder]) => {
            const value = numericValue(data, `m_${key}`);
            const ratio = tam > 0 && key !== 'tam' ? Math.min(value / tam * 100, 100) : key === 'tam' && value > 0 ? 100 : 0;
            return (
              <div className="market-row" key={key}>
                <div className="market-row-heading"><strong>{title}</strong>{key !== 'tam' && tam > 0 && value > 0 && <span>{(value / tam * 100).toFixed(1)}% del TAM</span>}</div>
                <div className="market-inputs">
                  <input type="number" min="0" value={data[`m_${key}`] ?? ''} placeholder="Cantidad" aria-label={`Cantidad ${key.toUpperCase()}`} disabled={locked} onChange={(event) => onChange(`m_${key}`, event.target.value)} />
                  <input value={data[`md_${key}`] ?? ''} placeholder={placeholder} aria-label={`Descripción ${key.toUpperCase()}`} disabled={locked} onChange={(event) => onChange(`md_${key}`, event.target.value)} />
                </div>
                <div className="market-bar"><span style={{ width: `${ratio}%` }} /></div>
                {key === 'som' && numericValue(data, 'm_sam') > 0 && value > numericValue(data, 'm_sam') && <small className="form-error">El SOM no puede superar al SAM.</small>}
              </div>
            );
          })}
        </section>
      </div>

      <section className="summary-panel problem-numbers">
        <header><h2>El problema en cifras</h2><p>Agrega hasta tres datos y su fuente. Usa solo cifras que puedas respaldar.</p></header>
        <div className="problem-number-grid">
          {[0, 1, 2].map((index) => (
            <div key={index}>
              <input value={data[`fv${index}`] ?? ''} placeholder="Cifra" aria-label={`Cifra ${index + 1}`} disabled={locked} onChange={(event) => onChange(`fv${index}`, event.target.value)} />
              <input value={data[`ft${index}`] ?? ''} placeholder="Qué significa y fuente" aria-label={`Descripción y fuente ${index + 1}`} disabled={locked} onChange={(event) => onChange(`ft${index}`, event.target.value)} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function runScenario(count, role, data) {
  let clients = numericValue(data, 'a_c0');
  let cumulative = 0;
  const arpa = numericValue(data, 'a_arpa');
  const baseChurn = numericValue(data, 'a_ch') / 100;
  const margin = numericValue(data, 'a_mg') / 100;
  const newClients = numericValue(data, 'a_nw');
  const cac = numericValue(data, 'a_cac');
  const fixedCosts = numericValue(data, 'a_fx');
  const salary = numericValue(data, 'sal');
  const result = [];

  for (let month = 1; month <= 12; month += 1) {
    const productivity = month === 1 ? 0 : month === 2 ? 0.5 : 1;
    const team = count * productivity;
    let churn = baseChurn;
    let newMonthlyClients = newClients;
    let monthlyArpa = arpa;
    if (role === 'sales') newMonthlyClients += numericValue(data, 'ev') * team;
    if (role === 'support') churn = Math.max(0, baseChurn - numericValue(data, 'es') / 100 * team);
    if (role === 'development') monthlyArpa += numericValue(data, 'ed') * team;
    clients = clients * (1 - churn) + newMonthlyClients;
    const revenue = clients * monthlyArpa;
    cumulative += revenue * margin - fixedCosts - count * salary - newMonthlyClients * cac;
    result.push({ clients, revenue, cumulative, churn, arpa: monthlyArpa, newClients: newMonthlyClients });
  }
  return result;
}

function SimulationPage({ data, editing, onChange }) {
  // La simulación debe poder explorarse en modo lectura sin desbloquear la
  // edición del plan compartido. Sus supuestos se mantienen como borrador local.
  const [scenarioData, setScenarioData] = useState(data);
  function updateScenario(key, value) {
    setScenarioData((current) => ({ ...current, [key]: value }));
    if (editing) onChange(key, value);
  }
  const scenarioCount = Math.min(6, Math.max(1, Number.parseInt(scenarioData.n, 10) || 2));
  const role = ['sales', 'support', 'development'].includes(scenarioData.role) ? scenarioData.role : 'sales';
  const withHire = runScenario(scenarioCount, role, scenarioData);
  const withoutHire = runScenario(0, role, scenarioData);
  const investment = scenarioCount * numericValue(scenarioData, 'sal') * 12;
  const netGain = withHire[11].cumulative - withoutHire[11].cumulative;
  const roi = investment > 0 ? netGain / investment * 100 : 0;
  const breakeven = withHire.findIndex((month, index) => index > 0 && month.cumulative >= withoutHire[index].cumulative) + 1;
  const chartValues = [0, ...withHire.map((month) => month.cumulative), ...withoutHire.map((month) => month.cumulative)];
  const min = Math.min(...chartValues);
  const max = Math.max(...chartValues);
  const range = max - min || 1;
  const plot = { left: 58, top: 16, width: 520, height: 190 };
  const x = (month) => plot.left + plot.width * month / 12;
  const y = (value) => plot.top + plot.height * (1 - (value - min) / range);
  const path = (series) => series.map((item, index) => `${index ? 'L' : 'M'} ${x(index + 1)} ${y(item.cumulative)}`).join(' ');
  const checkpoints = [1, 2, 3, 6, 12];
  const roleDetails = {
    sales: { title: 'Ventas', label: 'Clientes nuevos por mes, por persona', key: 'ev', suffix: '' },
    support: { title: 'Soporte', label: 'Reducción de la cancelación, por persona', key: 'es', suffix: ' pts' },
    development: { title: 'Desarrollo', label: 'Aumento del ingreso por cliente, por persona', key: 'ed', suffix: ' ₡' },
  }[role];

  function input(key, label, prefix = '', suffix = '') {
    return (
      <label className="simulation-field" key={key}>
        <span>{label}</span>
        <div className="simulation-input-wrap">
          {prefix && <i>{prefix}</i>}
          <input type="number" min="0" step="any" value={scenarioData[key] ?? SIM_DEFAULTS[key] ?? ''} onChange={(event) => updateScenario(key, event.target.value)} />
          {suffix && <i>{suffix}</i>}
        </div>
      </label>
    );
  }

  function formatSignedCurrency(value) {
    const sign = value < 0 ? '−' : '+';
    return `${sign}${formatCurrency(Math.abs(value))}`;
  }

  return (
    <div className="simulation-page">
      <div className="page-heading">
        <div className="page-heading-copy">
          <div className="page-eyebrow"><span className="live-dot" /> MODELO FINANCIERO · 12 MESES</div>
          <h1>Simulación de contratación</h1>
          <p>Compara el resultado del año contratando personal frente a no hacerlo.</p>
        </div>
      </div>

      <section className="simulation-kpis">
        <article><span>Sueldos en 12 meses</span><strong>{formatCurrency(investment)}</strong></article>
        <article><span>Resultado adicional neto</span><strong className={netGain >= 0 ? 'status-good' : 'status-warning'}>{formatSignedCurrency(netGain)}</strong></article>
        <article><span>Retorno sobre sueldos</span><strong className={roi >= 0 ? 'status-good' : 'status-warning'}>{investment > 0 ? `${roi < 0 ? '−' : '+'}${Math.abs(Math.round(roi))}%` : '—'}</strong></article>
        <article><span>Inversión recuperada</span><strong>{breakeven ? `Mes ${breakeven}` : 'Más de 12 meses'}</strong></article>
      </section>

      <div className="simulation-layout">
        <div className="simulation-controls-column">
          <section className="summary-panel">
            <header><h2>Escenario</h2><p>Ajusta los detalles de la contratación. Estos cambios solo afectan esta simulación.</p></header>
            <div className="simulation-field">
              <span>Empleados a contratar</span>
              <div className="choice-row">
                {[1, 2, 3, 4, 5, 6].map((number) => <button type="button" key={number} className={scenarioCount === number ? 'selected' : ''} aria-pressed={scenarioCount === number} onClick={() => updateScenario('n', String(number))}>{number}</button>)}
              </div>
            </div>
            <div className="simulation-field">
              <span>Rol</span>
              <div className="choice-row role-row">
                {Object.entries({ sales: 'Ventas', support: 'Soporte', development: 'Desarrollo' }).map(([key, label]) => <button type="button" key={key} className={role === key ? 'selected' : ''} aria-pressed={role === key} onClick={() => updateScenario('role', key)}>{label}</button>)}
              </div>
            </div>
            {input('sal', 'Costo mensual por persona', '₡')}
            {input(roleDetails.key, roleDetails.label, '', roleDetails.suffix)}
          </section>

          <section className="summary-panel">
            <header><h2>Supuestos del negocio</h2><p>Reemplázalos con tus datos.</p></header>
            <div className="simulation-assumptions">
              {input('a_c0', 'Clientes iniciales')}
              {input('a_arpa', 'Ingreso mensual por cliente', '₡')}
              {input('a_mg', 'Margen bruto', '', '%')}
              {input('a_ch', 'Cancelación mensual', '', '%')}
              {input('a_nw', 'Clientes nuevos por mes (sin contratar)')}
              {input('a_cac', 'Costo por cliente nuevo (CAC)', '₡')}
              {input('a_fx', 'Costos fijos mensuales', '₡')}
            </div>
          </section>
        </div>

        <div className="simulation-results-column">
          <section className="summary-panel simulation-chart-panel">
            <header><h2>Resultado acumulado</h2><p>Ganancia o pérdida neta acumulada durante 12 meses.</p></header>
            <div className="chart-legend">
              <span><i className="legend-solid" /> Con contratación</span>
              <span><i className="legend-dashed" /> Sin contratar</span>
              {breakeven > 0 && <span><i className="legend-dot" /> Inversión recuperada</span>}
            </div>
            <div className="simulation-chart-scroll">
              <svg className="simulation-chart" viewBox="0 0 600 238" role="img" aria-label="Resultado acumulado con y sin contratar en 12 meses">
                {[0, 1, 2, 3, 4].map((step) => {
                  const value = min + range * step / 4;
                  const lineY = plot.top + plot.height * (1 - step / 4);
                  return (
                    <g key={step}>
                      <line x1={plot.left} x2={plot.left + plot.width} y1={lineY} y2={lineY} className="sim-chart-grid" />
                      <text x={plot.left - 8} y={lineY + 4} textAnchor="end">{formatCurrency(value)}</text>
                    </g>
                  );
                })}
                <line x1={plot.left} x2={plot.left + plot.width} y1={y(0)} y2={y(0)} className="sim-chart-zero" />
                {Array.from({ length: 12 }, (_, index) => (
                  <text key={index} x={x(index + 1)} y="228" textAnchor="middle">{index + 1}</text>
                ))}
                <path d={path(withoutHire)} className="sim-line-baseline" />
                <path d={path(withHire)} className="sim-line-hire" />
                {breakeven > 0 && <circle cx={x(breakeven)} cy={y(withHire[breakeven - 1].cumulative)} r="5" className="sim-breakeven" />}
              </svg>
            </div>
            <p className="simulation-caption">{breakeven ? `La contratación alcanza o supera el escenario base en el mes ${breakeven}.` : 'La contratación no alcanza el escenario base durante los primeros 12 meses.'}</p>
          </section>

          <section className="summary-panel">
            <header><h2>Qué esperar en el tiempo</h2><p>Cambios frente a no contratar a nadie.</p></header>
            <div className="timeline-table">
              <div className="timeline-header"><span>Plazo</span><span>Clientes</span><span>Ingreso mensual</span><span>Neto vs. sin contratar</span></div>
              {checkpoints.map((month) => {
                const current = withHire[month - 1];
                const baseline = withoutHire[month - 1];
                const net = current.cumulative - baseline.cumulative;
                return (
                  <div className="timeline-row" key={month}>
                    <strong>{month === 12 ? 'En 1 año' : `En ${month} ${month === 1 ? 'mes' : 'meses'}`}</strong>
                    <span>{Math.round(current.clients).toLocaleString('es-MX')}</span>
                    <span>{formatCurrency(current.revenue)}</span>
                    <b className={net >= 0 ? 'status-good' : 'status-warning'}>{formatSignedCurrency(net)}</b>
                  </div>
                );
              })}
            </div>
            <p className="simulation-disclaimer">Modelo simplificado: la productividad es 0% el primer mes, 50% el segundo y 100% desde el tercero. El resultado descuenta sueldos, costos fijos y el costo de adquirir nuevos clientes. Los valores de ejemplo no son una predicción.</p>
          </section>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [canvas, setCanvas] = useState(loadCanvas);
  const [legacyData, setLegacyData] = useState(loadLegacyData);
  const [expandedId, setExpandedId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [unlockDialog, setUnlockDialog] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved');
  const [sidebar, setSidebar] = useState('full');
  const [passwordDialog, setPasswordDialog] = useState(false);
  // Contraseña de la sesión de edición actual (solo en memoria).
  const passwordRef = useRef(null);
  const skipSaveRef = useRef(false);
  const saveTimerRef = useRef(null);
  const latestRef = useRef({ canvas, legacyData });
  latestRef.current = { canvas, legacyData };
  const [activePage, setActivePage] = useState(() => {
    const page = window.location.hash.slice(1);
    return ['resumen', 'canvas', 'simulacion'].includes(page) ? page : 'canvas';
  });
  const [notice, setNotice] = useState('');
  const [importDialog, setImportDialog] = useState(false);
  const [importText, setImportText] = useState('');
  const [importProposal, setImportProposal] = useState(null);
  const [importBusy, setImportBusy] = useState(false);
  const [importMessage, setImportMessage] = useState('');

  async function readImportFile(file) {
    if (!file) return;
    setImportBusy(true);
    setImportProposal(null);
    try {
      const text = await extractDocumentText(file);
      if (!text.trim()) throw new Error('No se encontró texto. Si el PDF es un escaneo, pega aquí el texto reconocido por OCR.');
      setImportText(text);
      const proposal = prepareImport(text, canvas, legacyData);
      setImportProposal(proposal);
      setImportMessage(proposal.mappedSections
        ? `Texto leído. Se encontraron coincidencias para ${proposal.mappedSections} secciones.`
        : 'Texto leído, pero no se reconocieron temas del Lean Canvas. Prueba incluir subtítulos como problema, clientes, solución, ingresos o costos.');
    } catch (error) {
      setNotice(error.message || 'No se pudo leer el documento.');
    } finally {
      setImportBusy(false);
    }
  }

  function preparePastedText() {
    try {
      const proposal = prepareImport(importText, canvas, legacyData);
      setImportProposal(proposal);
      setImportMessage(proposal.mappedSections
        ? `Análisis terminado: ${proposal.mappedSections} secciones con contenido detectado.`
        : 'Análisis terminado, pero no se reconocieron temas. Añade subtítulos como problema, clientes, solución, ingresos o costos.');
    } catch (error) {
      setImportProposal(null);
      setImportMessage(`No se pudo analizar el texto: ${error.message}`);
    }
  }

  function applyImport() {
    if (!importProposal) return;
    setCanvas(importProposal.canvas);
    setLegacyData(importProposal.data);
    setImportDialog(false);
    setImportProposal(null);
    setNotice('Importación aplicada. Revisa los datos y ajusta las cifras antes de compartir el plan.');
  }

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.canvas, JSON.stringify(canvas));
    } catch (error) {
      console.error('No se pudo guardar el Lean Canvas.', error);
      setNotice('No se pudieron guardar los cambios en este navegador.');
    }
  }, [canvas]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.legacy, JSON.stringify(legacyData));
    } catch (error) {
      console.error('No se pudieron guardar los datos de negocio.', error);
      setNotice('No se pudieron guardar los datos de negocio en este navegador.');
    }
  }, [legacyData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedAt, String(Date.now()));
    } catch (error) {
      console.error('No se pudo registrar la fecha de guardado.', error);
    }
    // Los datos recién traídos del servidor no se vuelven a enviar.
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    // Solo se guarda en el servidor mientras la edición está desbloqueada.
    if (!passwordRef.current || sinServidor) return;
    setSaveStatus('pending');
    clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveNow, 700);
  }, [canvas, legacyData]);

  // Al abrir la app, trae la versión guardada en el servidor (la misma para todos).
  useEffect(() => {
    let cancelled = false;
    cargarDelServidor()
      .then((estado) => {
        if (cancelled || passwordRef.current || !estado?.guardadoEn || !Array.isArray(estado.canvas)) return;
        skipSaveRef.current = true;
        setCanvas(normalizarCanvas(estado.canvas));
        setLegacyData(normalizarDatos(estado.datos));
      })
      .catch((error) => console.error('No se pudieron cargar los datos del servidor.', error));
    return () => { cancelled = true; };
  }, []);

  // Avisa antes de cerrar la pestaña si hay cambios sin guardar.
  useEffect(() => {
    if (saveStatus !== 'pending' && saveStatus !== 'saving' && saveStatus !== 'error') return undefined;
    function warn(event) {
      event.preventDefault();
      event.returnValue = '';
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [saveStatus]);

  async function saveNow() {
    clearTimeout(saveTimerRef.current);
    const password = passwordRef.current;
    if (!password || sinServidor) return true;
    const { canvas: currentCanvas, legacyData: currentData } = latestRef.current;
    setSaveStatus('saving');
    try {
      await guardarEnServidor(password, currentCanvas, currentData);
      // Si hubo más cambios mientras se guardaba, quedan pendientes.
      if (latestRef.current.canvas !== currentCanvas || latestRef.current.legacyData !== currentData) {
        setSaveStatus('pending');
        saveTimerRef.current = setTimeout(saveNow, 700);
      } else {
        setSaveStatus('saved');
      }
      return true;
    } catch (error) {
      console.error('No se pudieron guardar los cambios.', error);
      setSaveStatus('error');
      setNotice(error.status === 401
        ? 'La contraseña cambió. Vuelve a entrar al modo edición para guardar.'
        : 'No se pudieron guardar los cambios en el servidor. Revisa tu conexión e inténtalo de nuevo.');
      return false;
    }
  }

  function startEditing() {
    if (sinServidor) {
      setEditing(true);
      return;
    }
    setUnlockDialog(true);
  }

  async function unlock(password) {
    try {
      await verificarClave(password);
    } catch (error) {
      return error.status === 401 ? 'La contraseña no es correcta.' : error.message;
    }
    passwordRef.current = password;
    setUnlockDialog(false);
    setEditing(true);
    setSaveStatus('saved');
    return null;
  }

  async function finishEditing() {
    if (saveStatus === 'pending' || saveStatus === 'saving' || saveStatus === 'error') {
      const ok = await saveNow();
      if (!ok) return;
    }
    passwordRef.current = null;
    setEditing(false);
    setPasswordDialog(false);
  }

  useEffect(() => {
    function syncPage() {
      const page = window.location.hash.slice(1);
      setActivePage(['resumen', 'canvas', 'simulacion'].includes(page) ? page : 'canvas');
    }
    window.addEventListener('hashchange', syncPage);
    return () => window.removeEventListener('hashchange', syncPage);
  }, []);

  function navigate(page) {
    setActivePage(page);
    if (window.location.hash !== `#${page}`) window.location.hash = page;
    window.scrollTo(0, 0);
  }

  function updateLegacyData(key, value) {
    setLegacyData((current) => ({ ...current, [key]: value }));
  }

  function updateBlock(blockId, nextBlock) {
    setCanvas((current) => current.map((block) => block.id === blockId ? nextBlock : block));
  }

  function addMetric(blockId) {
    setCanvas((current) => current.map((block) => block.id === blockId
      ? { ...block, metrics: [...block.metrics, { id: createId(), title: 'Nueva métrica', value: '0', trend: '0%' }] }
      : block));
  }

  function updateChart(blockId, chartId, nextChart) {
    setCanvas((current) => current.map((block) => block.id === blockId
      ? { ...block, charts: block.charts.map((chart) => chart.id === chartId ? nextChart : chart) }
      : block));
  }

  function updateTable(blockId, tableId, nextTable) {
    setCanvas((current) => current.map((block) => block.id === blockId
      ? { ...block, tables: block.tables.map((table) => table.id === tableId ? nextTable : table) }
      : block));
  }

  function addBlock() {
    const newBlock = {
      id: createId(),
      title: 'Nuevo cuadro',
      description: 'Escribe una descripción para este cuadro.',
      content: '',
      subFields: [],
      accent: '#6071d8',
      metrics: [],
      charts: [],
      tables: [],
    };
    setCanvas((current) => [...current, newBlock]);
    setExpandedId(newBlock.id);
  }

  const expandedBlock = canvas.find((block) => block.id === expandedId);

  return (
    <div className={`app-shell ${sidebar === 'hidden' ? 'sidebar-hidden' : ''} ${sidebar === 'compact' ? 'sidebar-compact' : ''}`}>
      {sidebar !== 'hidden' && (
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-mark"><BarChart3 size={20} /></div>
            {sidebar === 'full' && <span>SYDERAL <small>STRATEGY</small></span>}
            <div className="sidebar-controls">
              {sidebar === 'full' ? (
                <button className="sidebar-control" onClick={() => setSidebar('compact')} aria-label="Hacer pequeña la barra lateral" title="Hacer pequeña">
                  <ChevronLeft size={17} />
                </button>
              ) : (
                <button className="sidebar-control" onClick={() => setSidebar('full')} aria-label="Hacer grande la barra lateral" title="Hacer grande">
                  <ChevronRight size={17} />
                </button>
              )}
              <button className="sidebar-control" onClick={() => setSidebar('hidden')} aria-label="Ocultar barra lateral" title="Ocultar barra lateral">
                <PanelLeftClose size={17} />
              </button>
            </div>
          </div>
          <div className="sidebar-section-label">{sidebar === 'full' ? 'ESPACIO DE TRABAJO' : 'ESPACIO'}</div>
          <nav className="workspace-nav" aria-label="Navegación principal">
            <button className={`nav-item ${activePage === 'resumen' ? 'active' : ''}`} onClick={() => navigate('resumen')} title="Resumen">
              <FileText size={18} />
              {sidebar === 'full' && <span>Resumen</span>}
            </button>
            <button className={`nav-item ${activePage === 'canvas' ? 'active' : ''}`} onClick={() => navigate('canvas')} title="Lean Canvas">
              <LayoutDashboard size={18} />
              {sidebar === 'full' && <span>Lean Canvas</span>}
            </button>
            <button className={`nav-item ${activePage === 'simulacion' ? 'active' : ''}`} onClick={() => navigate('simulacion')} title="Simulación">
              <TrendingUp size={18} />
              {sidebar === 'full' && <span>Simulación</span>}
            </button>
          </nav>
        </aside>
      )}

      {sidebar === 'hidden' && (
        <button className="reopen-sidebar" onClick={() => setSidebar('full')} aria-label="Abrir barra lateral" title="Abrir barra lateral">
          <PanelLeftOpen size={19} />
        </button>
      )}

      <main className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Espacio de trabajo</span><ChevronRight size={14} />
            <strong>{activePage === 'resumen' ? 'Resumen' : activePage === 'simulacion' ? 'Simulación' : 'Lean Canvas'}</strong>
          </div>
          <div className="topbar-actions">
            <span className={`saved-status status-${editing ? saveStatus : 'readonly'}`}>
              <span />
              {!editing ? 'Modo lectura'
                : sinServidor ? 'Guardado en este navegador'
                : saveStatus === 'saved' ? 'Cambios guardados'
                : saveStatus === 'error' ? 'Error al guardar'
                : 'Guardando…'}
            </span>
            <button className={`edit-button ${editing ? 'is-editing' : ''}`} onClick={editing ? finishEditing : startEditing}>
              {editing ? <Check size={16} /> : <Settings2 size={16} />} {editing ? 'Terminar edición' : 'Editar'}
            </button>
            {activePage === 'canvas' && (
              <button className="pdf-button" onClick={() => descargarInforme({ canvas, data: legacyData, helpers: { numericValue, formatCurrency, runScenario } })}>
                <Download size={16} /> <span>Descargar PDF</span>
              </button>
            )}
            {editing && !sinServidor && (
              <button className="topbar-icon-button" onClick={() => setPasswordDialog(true)} aria-label="Cambiar contraseña" title="Cambiar contraseña">
                <KeyRound size={17} />
              </button>
            )}
            {sidebar === 'compact' && <button className="topbar-icon-button compact-hide" onClick={() => setSidebar('hidden')} aria-label="Ocultar barra lateral" title="Ocultar barra lateral"><PanelLeftClose size={17} /></button>}
          </div>
        </header>

        <div className="page-content">
          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={15} /></button>
            </div>
          )}

          {activePage === 'resumen' && (
            <SummaryPage canvas={canvas} data={legacyData} editing={editing} onChange={updateLegacyData} onNavigate={navigate} />
          )}

          {activePage === 'simulacion' && (
            <SimulationPage data={legacyData} editing={editing} onChange={updateLegacyData} />
          )}

          {activePage === 'canvas' && (
            <section className="canvas-page">
              <div className="page-heading">
                <div className="page-heading-copy">
                  <div className="page-eyebrow"><span className="live-dot" /> PLANIFICACIÓN ESTRATÉGICA <span className="heading-divider">/</span> {new Date().getFullYear()}</div>
                  {editing ? (
                    <input className="canvas-title-input" aria-label="Nombre del negocio" value={legacyData.empresa ?? ''} placeholder="Plan de estrategia" onChange={(event) => updateLegacyData('empresa', event.target.value)} />
                  ) : (
                    <h1>{legacyData.empresa || 'Plan de estrategia'}</h1>
                  )}
                  <p>Una vista clara de cómo creamos, entregamos y capturamos valor.</p>
                </div>
                <div className="heading-date">
                  <span>ÚLTIMA ACTUALIZACIÓN</span>
                  <strong>{legacyData.fecha || new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date())}</strong>
                </div>
              </div>

              <div className="canvas-toolbar">
                <div>
                  <strong>Lean Canvas</strong>
                  <span>{canvas.length} cuadros · respuestas y datos editables</span>
                </div>
                {editing && (
                  <>
                    <button className="secondary-button" onClick={() => { setImportDialog(true); setImportProposal(null); setImportMessage(''); }}><FileUp size={16} /> Importar documento</button>
                    <button className="secondary-button add-block-button" onClick={addBlock}><Plus size={16} /> Agregar cuadro</button>
                  </>
                )}
                <div className="canvas-hint"><Maximize2 size={14} /> Amplía un cuadro para explorar sus datos</div>
              </div>

              <div className="canvas-grid">
                {canvas.map((block, index) => (
                  <article
                    className={`canvas-tile canvas-tile-${block.id}`}
                    key={block.id}
                    style={{ '--block-accent': block.accent, '--tile-index': index }}
                    onClick={() => setExpandedId(block.id)}
                  >
                    <div className="tile-heading">
                      <span className="tile-number">{String(index + 1).padStart(2, '0')}</span>
                      <button
                        className="tile-expand-button"
                        onClick={(event) => { event.stopPropagation(); setExpandedId(block.id); }}
                        aria-label={`Ampliar ${block.title}`}
                        title="Ampliar cuadro"
                      >
                        <Maximize2 size={16} />
                      </button>
                    </div>
                    {editing ? (
                      <input
                        className="tile-title-input"
                        value={block.title}
                        aria-label="Nombre del cuadro"
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => updateBlock(block.id, { ...block, title: event.target.value })}
                      />
                    ) : (
                      <h2>{block.title}</h2>
                    )}
                    <p className="tile-prompt">{block.description}</p>
                    {editing ? (
                      <textarea
                        className="tile-content-input"
                        value={block.content}
                        aria-label={`Contenido de ${block.title}`}
                        onClick={(event) => event.stopPropagation()}
                        onChange={(event) => updateBlock(block.id, { ...block, content: event.target.value })}
                        rows={3}
                      />
                    ) : (
                      <p className="tile-answer">{block.content}</p>
                    )}
                    <div className="tile-footer">
                      <span><BarChart3 size={14} /> Abre para ver datos</span>
                      {editing && (
                        <button
                          className="tile-delete-button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setCanvas((current) => current.filter((item) => item.id !== block.id));
                          }}
                          aria-label={`Eliminar cuadro ${block.title}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      <span className="tile-open-label">Ver análisis <ChevronRight size={14} /></span>
                    </div>
                  </article>
                ))}
                {editing && (
                  <button className="new-tile" onClick={addBlock}>
                    <span><Plus size={21} /></span>
                    <strong>Agregar cuadro</strong>
                    <small>Amplía tu Lean Canvas</small>
                  </button>
                )}
              </div>

              <footer className="canvas-footer">
                <span><LockKeyhole size={13} /> {sinServidor ? 'Tu estrategia se guarda en este navegador' : 'Los cambios se guardan en línea para todos'}</span>
                <span>Syderal Technologies <span className="footer-separator">·</span> Lean Canvas</span>
              </footer>
            </section>
          )}
        </div>
      </main>

      {expandedBlock && (
        <CanvasDialog
          block={expandedBlock}
          editing={editing}
          onClose={() => setExpandedId(null)}
          onBlockChange={(nextBlock) => updateBlock(expandedBlock.id, nextBlock)}
          onAddMetric={() => addMetric(expandedBlock.id)}
          onDeleteMetric={(metricId) => updateBlock(expandedBlock.id, {
            ...expandedBlock,
            metrics: expandedBlock.metrics.filter((metric) => metric.id !== metricId),
          })}
          onAddChart={() => updateBlock(expandedBlock.id, {
            ...expandedBlock,
            charts: [...expandedBlock.charts, {
              id: createId(),
              title: 'Nuevo gráfico',
              type: 'bar',
              labels: ['Ene', 'Feb', 'Mar'],
              values: [10, 20, 15],
            }],
          })}
          onUpdateChart={(chartId, nextChart) => updateChart(expandedBlock.id, chartId, nextChart)}
          onAddTable={() => updateBlock(expandedBlock.id, {
            ...expandedBlock,
            tables: [...expandedBlock.tables, {
              id: createId(),
              title: 'Nueva tabla',
              headers: ['Elemento', 'Valor'],
              rows: [['Nuevo dato', '0']],
            }],
          })}
          onUpdateTable={(tableId, nextTable) => updateTable(expandedBlock.id, tableId, nextTable)}
        />
      )}
      {importDialog && (
        <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setImportDialog(false); }}>
          <section className="import-dialog" role="dialog" aria-modal="true" aria-labelledby="import-title">
            <header className="import-dialog-header">
              <div><span className="section-kicker">ASISTENTE DE CONTENIDO</span><h2 id="import-title">Importar documento</h2><p>Extraemos el texto localmente y proponemos contenido para el Lean Canvas y la simulación.</p></div>
              <button className="icon-button" onClick={() => setImportDialog(false)} aria-label="Cerrar"><X size={18} /></button>
            </header>
            <div className="import-dialog-content">
              <label className="import-file-button"><FileUp size={17} /> {importBusy ? 'Leyendo documento…' : 'Seleccionar PDF o archivo de texto'}
                <input type="file" accept=".pdf,.txt,.md,.csv,text/plain,text/markdown,text/csv" disabled={importBusy} onChange={(event) => readImportFile(event.target.files?.[0])} />
              </label>
              <span className="import-or">o pega el texto del informe</span>
              <textarea className="import-textarea" value={importText} onChange={(event) => { setImportText(event.target.value); setImportProposal(null); setImportMessage(''); }} placeholder="Pega aquí el texto. Los PDF escaneados requieren OCR antes de importarlos." rows={9} />
              <button type="button" className="secondary-button import-analyze-button" onClick={preparePastedText} disabled={!importText.trim()}>Analizar texto</button>
              {importMessage && <p className="import-message" role="status">{importMessage}</p>}
              {importProposal && <div className="import-preview" role="status">
                <strong>Propuesta lista</strong>
                <p>{importProposal.mappedSections} secciones con contenido detectado. Se generarán métricas y gráficas solo cuando el texto incluya cifras. Los campos de simulación solo cambian si se detectan etiquetas financieras reconocibles.</p>
                <p>Al aplicar, se reemplazará el contenido de las secciones detectadas. Revisa cada cifra antes de usarla.</p>
                <button className="edit-button is-editing" onClick={applyImport} disabled={!importProposal.mappedSections}><Check size={16} /> Aplicar propuesta</button>
              </div>}
            </div>
          </section>
        </div>
      )}

      {unlockDialog && (
        <UnlockDialog onClose={() => setUnlockDialog(false)} onUnlock={unlock} />
      )}

      {passwordDialog && (
        <PasswordDialog
          onClose={() => setPasswordDialog(false)}
          onSave={async (currentPassword, nextPassword) => {
            try {
              await cambiarClave(currentPassword, nextPassword);
            } catch (error) {
              return error.status === 401 ? 'La contraseña actual no coincide.' : error.message;
            }
            passwordRef.current = nextPassword;
            setPasswordDialog(false);
            setNotice('La contraseña se actualizó correctamente.');
            return null;
          }}
        />
      )}
    </div>
  );
}

export default App;
