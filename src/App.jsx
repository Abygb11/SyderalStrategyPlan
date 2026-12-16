import { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Download,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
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

const INITIAL_PASSWORD = 'Syderal!PlanEstrategia';
const STORAGE_KEYS = {
  canvas: 'syderal-lean-canvas',
  password: 'syderal-access-password',
  legacy: 'turnofacil:v5',
};
const SIM_DEFAULTS = {
  a_c0: 50,
  a_arpa: 50,
  a_mg: 70,
  a_ch: 5,
  a_nw: 10,
  a_cac: 45,
  a_fx: 2000,
  sal: 1500,
  ev: 15,
  es: 1.5,
  ed: 3,
};

const INITIAL_CANVAS = [
  {
    id: 'problem',
    title: 'Problema',
    description: 'Los retos más importantes que enfrenta el cliente.',
    accent: '#e77b63',
    metrics: [
      { id: 'm1', title: 'Entrevistas realizadas', value: '24', trend: '+18%' },
      { id: 'm2', title: 'Problema validado', value: '78%', trend: '+12%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Frecuencia del problema',
        type: 'bar',
        labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
        values: [12, 19, 16, 27],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Problemas identificados',
        headers: ['Necesidad', 'Prioridad'],
        rows: [
          ['Procesos manuales', 'Alta'],
          ['Falta de visibilidad', 'Media'],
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
      { id: 'm1', title: 'Clientes potenciales', value: '1,240', trend: '+22%' },
      { id: 'm2', title: 'Segmentos validados', value: '3', trend: '+1' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Clientes por segmento',
        type: 'bar',
        labels: ['PyME', 'Startup', 'Empresa'],
        values: [42, 28, 19],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Perfil objetivo',
        headers: ['Segmento', 'Tamaño'],
        rows: [
          ['PyME tecnológica', '10–100'],
          ['Startup en crecimiento', '5–50'],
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
      { id: 'm1', title: 'Intención de compra', value: '84%', trend: '+9%' },
      { id: 'm2', title: 'Satisfacción', value: '4.8/5', trend: '+0.4' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Valor percibido',
        type: 'line',
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
        values: [48, 56, 61, 75, 84],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Beneficios clave',
        headers: ['Beneficio', 'Impacto'],
        rows: [
          ['Ahorro de tiempo', 'Alto'],
          ['Decisiones claras', 'Alto'],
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
      { id: 'm1', title: 'Funciones probadas', value: '8', trend: '+2' },
      { id: 'm2', title: 'Tasa de activación', value: '68%', trend: '+7%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Uso de funciones',
        type: 'bar',
        labels: ['Canvas', 'Reportes', 'Alertas', 'Exportar'],
        values: [86, 64, 42, 31],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Funciones del MVP',
        headers: ['Función', 'Estado'],
        rows: [
          ['Panel de métricas', 'En prueba'],
          ['Exportación PDF', 'Disponible'],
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
      { id: 'm1', title: 'Leads del mes', value: '186', trend: '+31%' },
      { id: 'm2', title: 'Conversión', value: '12.6%', trend: '+2.1%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Leads por canal',
        type: 'bar',
        labels: ['Referidos', 'Web', 'Eventos', 'Redes'],
        values: [48, 37, 24, 19],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Rendimiento de canales',
        headers: ['Canal', 'Costo por lead'],
        rows: [
          ['Referidos', '$12'],
          ['Sitio web', '$28'],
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
      { id: 'm1', title: 'Ingreso mensual', value: '$42,800', trend: '+16%' },
      { id: 'm2', title: 'Ingreso promedio', value: '$214', trend: '+5%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Ingresos mensuales',
        type: 'line',
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
        values: [24, 29, 31, 37, 43],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Fuentes de ingreso',
        headers: ['Fuente', 'Participación'],
        rows: [
          ['Suscripción', '72%'],
          ['Servicios', '28%'],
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
      { id: 'm1', title: 'Costo operativo', value: '$18,400', trend: '−4%' },
      { id: 'm2', title: 'Margen bruto', value: '57%', trend: '+6%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Costos por categoría',
        type: 'bar',
        labels: ['Equipo', 'Tecnología', 'Ventas', 'Operación'],
        values: [38, 24, 22, 16],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Costos principales',
        headers: ['Categoría', 'Mensual'],
        rows: [
          ['Equipo', '$8,200'],
          ['Tecnología', '$4,100'],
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
      { id: 'm1', title: 'Usuarios activos', value: '2,840', trend: '+24%' },
      { id: 'm2', title: 'Retención mensual', value: '91%', trend: '+3%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Usuarios activos',
        type: 'line',
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
        values: [38, 45, 54, 68, 82],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Indicadores del producto',
        headers: ['Indicador', 'Objetivo'],
        rows: [
          ['Retención', '> 85%'],
          ['Activación', '> 65%'],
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
      { id: 'm1', title: 'Alianzas activas', value: '7', trend: '+2' },
      { id: 'm2', title: 'Ventaja diferencial', value: '86%', trend: '+11%' },
    ],
    charts: [
      {
        id: 'g1',
        title: 'Diferenciación percibida',
        type: 'line',
        labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May'],
        values: [52, 59, 63, 76, 86],
      },
    ],
    tables: [
      {
        id: 't1',
        title: 'Activos diferenciales',
        headers: ['Activo', 'Nivel'],
        rows: [
          ['Metodología propia', 'Alto'],
          ['Red de aliados', 'En expansión'],
        ],
      },
    ],
  },
];

const CANVAS_CONTENT = {
  problem: {
    legacyKey: 'prob',
    content: 'Procesos manuales que consumen tiempo y dificultan el seguimiento de resultados.',
    subFields: [{ id: 'alternative', legacyKey: 'alt', title: 'Alternativas existentes', value: 'Hojas de cálculo y herramientas desconectadas.' }],
  },
  segments: {
    legacyKey: 'cus',
    content: 'Pequeñas y medianas empresas que necesitan ordenar su planeación estratégica.',
    subFields: [{ id: 'early-adopters', legacyKey: 'ea', title: 'Adoptantes tempranos', value: 'Equipos de dirección con objetivos de crecimiento definidos.' }],
  },
  value: {
    legacyKey: 'uvp',
    content: 'Convierte la estrategia en un plan visible, medible y accionable para todo el equipo.',
    subFields: [{ id: 'high-concept', legacyKey: 'hlc', title: 'Concepto de alto nivel', value: 'Un espacio de estrategia sencillo y colaborativo.' }],
  },
  solution: {
    legacyKey: 'sol',
    content: 'Canvas colaborativo, seguimiento de indicadores y reportes ejecutivos.',
    subFields: [],
  },
  channels: {
    legacyKey: 'can',
    content: 'Venta consultiva, recomendaciones de clientes y contenido digital.',
    subFields: [],
  },
  revenue: {
    legacyKey: 'rev',
    content: 'Suscripción mensual por equipo y servicios de acompañamiento estratégico.',
    subFields: [],
  },
  costs: {
    legacyKey: 'cost',
    content: 'Desarrollo de producto, infraestructura tecnológica y adquisición de clientes.',
    subFields: [],
  },
  metrics: {
    legacyKey: 'met',
    content: 'Activación, retención mensual, conversión y crecimiento de ingresos.',
    subFields: [],
  },
  advantage: {
    legacyKey: 'unf',
    content: 'Metodología propia combinada con acompañamiento práctico y datos de negocio.',
    subFields: [],
  },
};

const CANVAS_SEED = INITIAL_CANVAS.map((block) => ({
  ...block,
  ...CANVAS_CONTENT[block.id],
}));

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadLegacyData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.legacy);
    const parsed = saved ? JSON.parse(saved) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (error) {
    console.error('No se pudieron leer los datos previos de TurnoFácil.', error);
    return {};
  }
}

function loadCanvas() {
  const saved = localStorage.getItem(STORAGE_KEYS.canvas);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((block) => ({
          ...block,
          content: typeof block.content === 'string' ? block.content : '',
          subFields: Array.isArray(block.subFields) ? block.subFields : [],
          metrics: Array.isArray(block.metrics) ? block.metrics : [],
          charts: Array.isArray(block.charts) ? block.charts : [],
          tables: Array.isArray(block.tables) ? block.tables : [],
        }));
      }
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

function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);

  function submit(event) {
    event.preventDefault();
    if (!onLogin(password)) {
      setError('La contraseña no es correcta.');
      return;
    }
    setError('');
  }

  return (
    <main className="login-page">
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <form className="login-card" onSubmit={submit}>
        <div className="brand-mark login-brand"><BarChart3 size={22} /></div>
        <span className="section-kicker">SYDERAL TECHNOLOGIES</span>
        <h1>Plan de estrategia</h1>
        <p>Ingresa tu contraseña para acceder al Lean Canvas.</p>
        <label className="login-label" htmlFor="access-password">Contraseña</label>
        <div className="password-field">
          <LockKeyhole size={17} />
          <input
            id="access-password"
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
        <button className="primary-button login-submit" type="submit">
          Entrar al canvas <ChevronRight size={17} />
        </button>
        <span className="login-footnote"><LockKeyhole size={13} /> Acceso privado al espacio de estrategia</span>
      </form>
      <span className="login-copyright">© {new Date().getFullYear()} Syderal Technologies</span>
    </main>
  );
}

function PasswordDialog({ currentPassword, onClose, onSave }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (current !== currentPassword) {
      setError('La contraseña actual no coincide.');
      return;
    }
    if (next.length < 8) {
      setError('La nueva contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (next !== confirm) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }
    onSave(next);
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
        <p>Cambia la contraseña que protege este espacio de trabajo.</p>
        <label>Contraseña actual<input type="password" value={current} onChange={(event) => setCurrent(event.target.value)} autoComplete="current-password" /></label>
        <label>Nueva contraseña<input type="password" value={next} onChange={(event) => setNext(event.target.value)} autoComplete="new-password" /></label>
        <label>Confirmar nueva contraseña<input type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} autoComplete="new-password" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="primary-button" type="submit"><Check size={16} /> Guardar contraseña</button>
      </form>
    </div>
  );
}

function downloadCanvasPdf(canvas) {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const date = new Intl.DateTimeFormat('es-MX', { dateStyle: 'long' }).format(new Date());
  const left = 18;
  const right = 192;
  let y = 22;

  function ensureSpace(height = 10) {
    if (y + height > 278) {
      pdf.addPage();
      y = 20;
    }
  }

  function addText(text, options = {}) {
    const { size = 10, color = [77, 87, 105], bold = false, indent = 0 } = options;
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(String(text || '—'), right - left - indent);
    ensureSpace(lines.length * size * 0.48 + 2);
    pdf.text(lines, left + indent, y);
    y += lines.length * size * 0.48 + 2;
  }

  pdf.setFillColor(29, 38, 58);
  pdf.rect(0, 0, 210, 49, 'F');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.setTextColor(175, 186, 212);
  pdf.text('SYDERAL TECHNOLOGIES  /  ESTRATEGIA', left, 16);
  pdf.setFontSize(23);
  pdf.setTextColor(255, 255, 255);
  pdf.text('Lean Canvas', left, 29);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.setTextColor(203, 211, 228);
  pdf.text(`Reporte ejecutivo · ${date}`, left, 39);
  y = 60;

  canvas.forEach((block, index) => {
    ensureSpace(22);
    if (index > 0) {
      pdf.setDrawColor(225, 229, 237);
      pdf.line(left, y - 4, right, y - 4);
    }
    addText(block.title, { size: 15, bold: true, color: [29, 38, 58] });
    addText(block.description, { size: 9, color: [107, 116, 134] });
    addText(block.content);
    block.subFields.forEach((field) => addText(`${field.title}: ${field.value}`, { indent: 3 }));
    if (block.metrics.length) {
      addText('MÉTRICAS', { size: 8, bold: true, color: [89, 98, 221] });
      block.metrics.forEach((metric) => addText(`${metric.title}: ${metric.value} (${metric.trend})`, { indent: 3 }));
    }
    if (block.charts.length) {
      addText('GRÁFICOS', { size: 8, bold: true, color: [89, 98, 221] });
      block.charts.forEach((chart) => addText(`${chart.title} · ${chart.type === 'bar' ? 'Barras' : 'Línea'}: ${chart.labels.map((label, i) => `${label} ${chart.values[i] ?? ''}`).join(' | ')}`, { indent: 3 }));
    }
    if (block.tables.length) {
      addText('TABLAS', { size: 8, bold: true, color: [89, 98, 221] });
      block.tables.forEach((table) => {
        addText(table.title, { bold: true, indent: 3 });
        table.rows.forEach((row) => addText(row.join('  |  '), { indent: 6 }));
      });
    }
    y += 3;
  });

  const pageCount = pdf.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(135, 143, 159);
    pdf.text(`Syderal Technologies · ${date}`, left, 288);
    pdf.text(`${page} / ${pageCount}`, right, 288, { align: 'right' });
  }
  pdf.save(`lean-canvas-${new Date().toISOString().slice(0, 10)}.pdf`);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function numericValue(source, key) {
  const value = Number.parseFloat(String(source[key] ?? SIM_DEFAULTS[key] ?? 0).replace(',', '.'));
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function SummaryPage({ canvas, data, onChange, onNavigate }) {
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
      <div className="summary-note"><span>Datos de prueba</span> Los indicadores se calculan con los supuestos editables en Simulación.</div>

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
                  onChange={(event) => onChange(`cn${index}`, event.target.value)}
                />
                <label><input
                  aria-label={`Porcentaje ${index + 1}`}
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  value={data[`cp${index}`] ?? ''}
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
                  <input type="number" min="0" value={data[`m_${key}`] ?? ''} placeholder="Cantidad" aria-label={`Cantidad ${key.toUpperCase()}`} onChange={(event) => onChange(`m_${key}`, event.target.value)} />
                  <input value={data[`md_${key}`] ?? ''} placeholder={placeholder} aria-label={`Descripción ${key.toUpperCase()}`} onChange={(event) => onChange(`md_${key}`, event.target.value)} />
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
              <input value={data[`fv${index}`] ?? ''} placeholder="Cifra" aria-label={`Cifra ${index + 1}`} onChange={(event) => onChange(`fv${index}`, event.target.value)} />
              <input value={data[`ft${index}`] ?? ''} placeholder="Qué significa y fuente" aria-label={`Descripción y fuente ${index + 1}`} onChange={(event) => onChange(`ft${index}`, event.target.value)} />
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

function SimulationPage({ data, onChange }) {
  const count = Math.min(6, Math.max(1, Number.parseInt(data.n, 10) || 2));
  const role = ['sales', 'support', 'development'].includes(data.role) ? data.role : 'sales';
  const withHire = runScenario(count, role, data);
  const withoutHire = runScenario(0, role, data);
  const investment = count * numericValue(data, 'sal') * 12;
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
    development: { title: 'Desarrollo', label: 'Aumento del ingreso por cliente, por persona', key: 'ed', suffix: ' $' },
  }[role];

  function input(key, label, prefix = '', suffix = '') {
    return (
      <label className="simulation-field" key={key}>
        <span>{label}</span>
        <div className="simulation-input-wrap">
          {prefix && <i>{prefix}</i>}
          <input type="number" min="0" step="any" value={data[key] ?? SIM_DEFAULTS[key] ?? ''} onChange={(event) => onChange(key, event.target.value)} />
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
            <header><h2>Escenario</h2><p>Ajusta los detalles de la contratación.</p></header>
            <div className="simulation-field">
              <span>Empleados a contratar</span>
              <div className="choice-row">
                {[1, 2, 3, 4, 5, 6].map((number) => <button key={number} className={count === number ? 'selected' : ''} aria-pressed={count === number} onClick={() => onChange('n', String(number))}>{number}</button>)}
              </div>
            </div>
            <div className="simulation-field">
              <span>Rol</span>
              <div className="choice-row role-row">
                {Object.entries({ sales: 'Ventas', support: 'Soporte', development: 'Desarrollo' }).map(([key, label]) => <button key={key} className={role === key ? 'selected' : ''} aria-pressed={role === key} onClick={() => onChange('role', key)}>{label}</button>)}
              </div>
            </div>
            {input('sal', 'Costo mensual por persona', '$')}
            {input(roleDetails.key, roleDetails.label, '', roleDetails.suffix)}
          </section>

          <section className="summary-panel">
            <header><h2>Supuestos del negocio</h2><p>Reemplázalos con tus datos.</p></header>
            <div className="simulation-assumptions">
              {input('a_c0', 'Clientes iniciales')}
              {input('a_arpa', 'Ingreso mensual por cliente', '$')}
              {input('a_mg', 'Margen bruto', '', '%')}
              {input('a_ch', 'Cancelación mensual', '', '%')}
              {input('a_nw', 'Clientes nuevos por mes (sin contratar)')}
              {input('a_cac', 'Costo por cliente nuevo (CAC)', '$')}
              {input('a_fx', 'Costos fijos mensuales', '$')}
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
  const [password, setPassword] = useState(() => localStorage.getItem(STORAGE_KEYS.password) || INITIAL_PASSWORD);
  const [authenticated, setAuthenticated] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [sidebar, setSidebar] = useState('full');
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [activePage, setActivePage] = useState(() => {
    const page = window.location.hash.slice(1);
    return ['resumen', 'canvas', 'simulacion'].includes(page) ? page : 'resumen';
  });
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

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
      localStorage.setItem(STORAGE_KEYS.password, password);
    } catch (error) {
      console.error('No se pudo guardar la contraseña.', error);
      setNotice('No se pudo guardar la contraseña en este navegador.');
    }
  }, [password]);

  useEffect(() => {
    function syncPage() {
      const page = window.location.hash.slice(1);
      setActivePage(['resumen', 'canvas', 'simulacion'].includes(page) ? page : 'resumen');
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

  function resetAllData() {
    setCanvas(CANVAS_SEED.map((block) => ({
      ...block,
      metrics: block.metrics.map((metric) => ({ ...metric })),
      charts: block.charts.map((chart) => ({ ...chart, labels: [...chart.labels], values: [...chart.values] })),
      tables: block.tables.map((table) => ({ ...table, headers: [...table.headers], rows: table.rows.map((row) => [...row]) })),
      subFields: block.subFields.map((field) => ({ ...field })),
    })));
    setLegacyData({});
    setExpandedId(null);
    setEditing(false);
    setConfirmReset(false);
    setNotice('Se restauraron los datos de prueba. La contraseña no cambió.');
  }

  const expandedBlock = canvas.find((block) => block.id === expandedId);

  if (!authenticated) {
    return <LoginScreen onLogin={(attempt) => {
      if (attempt !== password) return false;
      setAuthenticated(true);
      return true;
    }} />;
  }

  return (
    <div className={`app-shell ${sidebar === 'hidden' ? 'sidebar-hidden' : ''} ${sidebar === 'compact' ? 'sidebar-compact' : ''}`}>
      {sidebar !== 'hidden' && (
        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="brand-mark"><BarChart3 size={20} /></div>
            {sidebar === 'full' && <span>SYDERAL <small>STRATEGY</small></span>}
            <div className="sidebar-controls">
              {sidebar === 'full' && (
                <button className="sidebar-control" onClick={() => setSidebar('compact')} aria-label="Hacer pequeña la barra lateral" title="Hacer pequeña">
                  <ChevronLeft size={17} />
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
          <div className="sidebar-bottom">
            <div className="sidebar-help">
              <CircleHelp size={17} />
              {sidebar === 'full' && <span>¿Necesitas ayuda?</span>}
            </div>
            {sidebar === 'full' && (
              <button
                className="nav-item reset-item"
                onClick={() => confirmReset ? resetAllData() : setConfirmReset(true)}
                title="Restablecer datos de prueba"
              >
                {confirmReset ? <Check size={17} /> : <Trash2 size={17} />}
                <span>{confirmReset ? 'Confirmar restablecer' : 'Restablecer datos'}</span>
              </button>
            )}
            <button className="nav-item logout-item" onClick={() => { setAuthenticated(false); setExpandedId(null); }} title="Cerrar sesión">
              <LogOut size={18} />
              {sidebar === 'full' && <span>Cerrar sesión</span>}
            </button>
          </div>
        </aside>
      )}

      {sidebar === 'hidden' && (
        <button className="reopen-sidebar" onClick={() => setSidebar('full')} aria-label="Abrir barra lateral" title="Abrir barra lateral">
          <PanelLeftOpen size={19} />
        </button>
      )}
      {sidebar === 'compact' && (
        <button className="compact-expand" onClick={() => setSidebar('full')} aria-label="Expandir barra lateral" title="Expandir barra lateral">
          <PanelLeftOpen size={17} />
        </button>
      )}

      <main className="workspace">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Espacio de trabajo</span><ChevronRight size={14} />
            <strong>{activePage === 'resumen' ? 'Resumen' : activePage === 'simulacion' ? 'Simulación' : 'Lean Canvas'}</strong>
          </div>
          <div className="topbar-actions">
            <span className="saved-status"><span /> Guardado automáticamente</span>
            {activePage === 'canvas' && (
              <button className={`edit-button ${editing ? 'is-editing' : ''}`} onClick={() => setEditing((current) => !current)}>
                <Settings2 size={16} /> {editing ? 'Terminar edición' : 'Editar canvas'}
              </button>
            )}
            {activePage === 'canvas' && (
              <button className="pdf-button" onClick={() => downloadCanvasPdf(canvas)}>
                <Download size={16} /> <span>Descargar PDF</span>
              </button>
            )}
            <button className="topbar-icon-button" onClick={() => setPasswordDialog(true)} aria-label="Cambiar contraseña" title="Cambiar contraseña">
              <KeyRound size={17} />
            </button>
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
            <SummaryPage canvas={canvas} data={legacyData} onChange={updateLegacyData} onNavigate={navigate} />
          )}

          {activePage === 'simulacion' && (
            <SimulationPage data={legacyData} onChange={updateLegacyData} />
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
                  <button className="secondary-button add-block-button" onClick={addBlock}><Plus size={16} /> Agregar cuadro</button>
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
                <span><LockKeyhole size={13} /> Tu estrategia se guarda en este navegador</span>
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

      {passwordDialog && (
        <PasswordDialog
          currentPassword={password}
          onClose={() => setPasswordDialog(false)}
          onSave={(nextPassword) => {
            setPassword(nextPassword);
            setPasswordDialog(false);
            setNotice('La contraseña se actualizó correctamente.');
          }}
        />
      )}
    </div>
  );
}

export default App;
