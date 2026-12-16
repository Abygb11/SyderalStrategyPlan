import { jsPDF } from 'jspdf';
import { REGULAR, BOLD } from './pdfFonts.js';

const ACC = [37, 99, 235];
const BLUE = [10, 61, 145];
const INK = [0, 0, 0];
const DARK = [19, 21, 24];
const SOFT = [236, 242, 252];
const ROW = [244, 247, 253];
const L = 18;
const R = 192;
const W = R - L;

// Genera el informe completo (portada, resumen, cuadros del canvas, simulación) con los datos actuales de la app.
export function descargarInforme({ canvas, data, helpers }) {
  const { numericValue, formatCurrency, runScenario } = helpers;
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  pdf.addFileToVFS('R-Regular.ttf', REGULAR);
  pdf.addFont('R-Regular.ttf', 'R', 'normal');
  pdf.addFileToVFS('R-Bold.ttf', BOLD);
  pdf.addFont('R-Bold.ttf', 'R', 'bold');
  pdf.setLineHeightFactor(1.3);

  const empresa = data.empresa || 'HOMY';
  const fecha = data.fecha || new Intl.DateTimeFormat('es-CR', { dateStyle: 'long' }).format(new Date());
  const nf = (v) => new Intl.NumberFormat('es-CR').format(Math.round(v));
  let y = 0;

  const set = (size, bold, color) => { pdf.setFont('R', bold ? 'bold' : 'normal'); pdf.setFontSize(size); pdf.setTextColor(...color); };
  const page = () => { pdf.addPage(); y = 28; };
  const room = (h) => { if (y + h > 272) page(); };

  function para(text, { size = 10.5, bold = false, color = INK, gap = 3 } = {}) {
    set(size, bold, color);
    const lines = pdf.splitTextToSize(String(text || '—'), W);
    const h = lines.length * size * 0.46;
    room(h + gap);
    pdf.text(lines, L, y + size * 0.35);
    y += h + gap;
  }

  function label(text) {
    room(10);
    set(8.5, true, ACC);
    pdf.text(text.toUpperCase(), L, y + 3, { charSpace: 0.7 });
    y += 6.5;
  }

  function heading(num, title) {
    room(24);
    pdf.setFillColor(...SOFT);
    pdf.rect(L - 4, y - 6, W + 8, 16, 'F');
    set(21, true, BLUE);
    pdf.text(num, L, y + 6);
    const x = L + (num ? pdf.getTextWidth(num) + 4 : 0);
    set(21, true, INK);
    pdf.text(title, x, y + 6);
    pdf.setDrawColor(...INK);
    pdf.setLineWidth(0.7);
    pdf.line(L - 4, y + 10, R + 4, y + 10);
    y += 19;
  }

  function table(head, rows, widths) {
    const ws = widths || head.map((_, i) => (i === 0 ? 2 : 1));
    const total = ws.reduce((a, b) => a + b, 0);
    const cw = ws.map((v) => (v / total) * W);
    const right = head.map((_, i) => i > 0 && rows.every((r) => String(r[i] ?? '').length <= 22));
    const drawHead = () => {
      room(10);
      pdf.setFillColor(...DARK);
      pdf.rect(L, y, W, 8, 'F');
      set(9, true, [255, 255, 255]);
      let x = L;
      head.forEach((h, i) => {
        if (right[i]) pdf.text(h, x + cw[i] - 2, y + 5.4, { align: 'right' });
        else pdf.text(h, x + 2, y + 5.4);
        x += cw[i];
      });
      y += 8;
    };
    drawHead();
    rows.forEach((r, ri) => {
      set(9.5, false, INK);
      const cells = r.map((c, i) => pdf.splitTextToSize(String(c ?? '—'), cw[i] - 4));
      const h = Math.max(...cells.map((c) => c.length)) * 4.5 + 3.2;
      if (y + h > 272) { page(); drawHead(); }
      if (ri % 2 === 0) { pdf.setFillColor(...ROW); pdf.rect(L, y, W, h, 'F'); }
      let x = L;
      cells.forEach((c, i) => {
        set(9.5, i === 0, INK);
        if (right[i]) pdf.text(c, x + cw[i] - 2, y + 4.6, { align: 'right' });
        else pdf.text(c, x + 2, y + 4.6);
        x += cw[i];
      });
      y += h;
    });
    pdf.setDrawColor(200, 208, 224);
    pdf.setLineWidth(0.2);
    pdf.line(L, y, R, y);
    y += 6;
  }

  function chart(c) {
    const labels = c.labels || [];
    const raw = c.values || [];
    const vals = raw.map((v) => Number(v) || 0);
    para(`${c.title} · ${c.type === 'bar' ? 'Barras' : 'Línea'}`, { bold: true, gap: 2 });
    if (c.type === 'bar') {
      const max = Math.max(...vals, 1);
      labels.forEach((lb, i) => {
        room(7);
        set(9.5, false, INK);
        pdf.text(pdf.splitTextToSize(String(lb), 56)[0], L, y + 4);
        pdf.setFillColor(226, 232, 243);
        pdf.roundedRect(L + 60, y + 0.8, 90, 4, 2, 2, 'F');
        if (vals[i] > 0) {
          pdf.setFillColor(...ACC);
          pdf.roundedRect(L + 60, y + 0.8, Math.max(2, (90 * vals[i]) / max), 4, 2, 2, 'F');
        }
        set(9.5, true, INK);
        pdf.text(String(raw[i] ?? ''), R, y + 4, { align: 'right' });
        y += 6.5;
      });
    } else {
      room(50);
      const x0 = L + 8;
      const w = W - 16;
      const h = 34;
      const max = Math.max(...vals, 1);
      const min = Math.min(...vals, 0);
      const px = (i) => x0 + (vals.length > 1 ? (w * i) / (vals.length - 1) : w / 2);
      const py = (v) => y + 6 + (h - 6) * (1 - (v - min) / (max - min || 1));
      pdf.setDrawColor(200, 208, 224);
      pdf.setLineWidth(0.2);
      pdf.line(x0, y + h, x0 + w, y + h);
      pdf.setDrawColor(...ACC);
      pdf.setLineWidth(0.8);
      vals.forEach((v, i) => { if (i) pdf.line(px(i - 1), py(vals[i - 1]), px(i), py(v)); });
      vals.forEach((v, i) => {
        pdf.setFillColor(...ACC);
        pdf.circle(px(i), py(v), 1, 'F');
        set(8.5, true, INK);
        pdf.text(String(raw[i] ?? ''), px(i), py(v) - 2.5, { align: 'center' });
        set(8.5, false, INK);
        pdf.text(String(labels[i] ?? ''), px(i), y + h + 5, { align: 'center' });
      });
      y += h + 9;
    }
    y += 3;
  }

  function callout(title, text) {
    set(10.5, false, INK);
    const lines = pdf.splitTextToSize(String(text || '—'), W - 12);
    const h = lines.length * 4.9 + 12;
    room(h + 3);
    pdf.setFillColor(...SOFT);
    pdf.rect(L, y, W, h, 'F');
    pdf.setFillColor(...ACC);
    pdf.rect(L, y, 1.2, h, 'F');
    set(10.5, true, BLUE);
    pdf.text(title, L + 6, y + 6);
    set(10.5, false, INK);
    pdf.text(lines, L + 6, y + 12);
    y += h + 6;
  }

  function cards(items) {
    room(52);
    const cw = (W - 12) / 4;
    items.forEach(([value, text], i) => {
      const x = L + i * (cw + 4);
      pdf.setFillColor(...DARK);
      pdf.roundedRect(x, y, cw, 46, 1.5, 1.5, 'F');
      pdf.setFillColor(...ACC);
      pdf.rect(x, y, cw, 1.4, 'F');
      set(String(value).length > 9 ? 13 : 17, true, [255, 255, 255]);
      pdf.text(pdf.splitTextToSize(String(value), cw - 8), x + 4, y + 13);
      set(8, false, [205, 212, 228]);
      pdf.text(pdf.splitTextToSize(String(text), cw - 8).slice(0, 6), x + 4, y + 21);
    });
    y += 52;
  }

  // ---------- Portada ----------
  pdf.setFillColor(...DARK);
  pdf.rect(0, 0, 210, 297, 'F');
  pdf.setLineWidth(0.3);
  pdf.setDrawColor(52, 58, 70);
  pdf.circle(160, 262, 75, 'S');
  pdf.setDrawColor(...ACC);
  pdf.circle(168, 255, 55, 'S');
  set(20, true, [255, 255, 255]);
  pdf.text('SYDERAL', L, 32);
  set(7.5, false, [170, 180, 205]);
  pdf.text('TECHNOLOGIES', L, 37, { charSpace: 1.2 });
  set(9, true, [120, 160, 240]);
  pdf.text('INFORME · LEAN CANVAS Y SIMULACIÓN', L, 98, { charSpace: 1 });
  set(30, true, [255, 255, 255]);
  const title = pdf.splitTextToSize(`Informe del Dashboard ${empresa}`, W);
  pdf.text(title, L, 112);
  const barY = 112 + title.length * 12;
  pdf.setFillColor(...ACC);
  pdf.rect(L, barY, 38, 1.6, 'F');
  set(12, false, [205, 212, 228]);
  pdf.text(pdf.splitTextToSize('Lectura del diagnóstico operativo: dónde se pierde la demanda, cuánto dinero y tiempo representa, el Lean Canvas, los supuestos del negocio y la simulación de contratación.', 150), L, barY + 12);
  pdf.setDrawColor(70, 76, 88);
  pdf.line(L, 244, R, 244);
  [['Cliente', empresa], ['Preparado por', 'Syderal Technologies'], ['Periodo analizado', '2 de noviembre – 4 de diciembre de 2026 (solicitudes de clientes reales)'], ['Fecha', `${fecha}${data.version ? ` · versión ${data.version}` : ''}`], ['Clasificación', 'Confidencial. Solo resultados agregados.']].forEach(([k, v], i) => {
    set(9.5, true, [255, 255, 255]);
    pdf.text(`${k}:`, L, 252 + i * 6);
    set(9.5, false, [205, 212, 228]);
    pdf.text(v, L + pdf.getTextWidth(`${k}: `) + 1, 252 + i * 6);
  });

  // ---------- Resumen ejecutivo ----------
  page();
  heading('', 'Resumen ejecutivo');
  const filled = canvas.filter((b) => b.content.trim()).length;
  para(`Este informe se genera con los datos actuales de ${empresa}: el Lean Canvas, el Resumen y la Simulación de contratación. Fecha ${fecha}${data.version ? `, versión ${data.version}` : ''}.`);
  cards([
    [data.fv0 || '—', data.ft0 || ''],
    [data.fv1 || '—', data.ft1 || ''],
    [data.fv2 || '—', data.ft2 || ''],
    [`${filled} de ${canvas.length}`, 'cuadros del Lean Canvas con contenido'],
  ]);
  callout('Propuesta única de valor', canvas.find((b) => b.id === 'value')?.content);
  const clients = numericValue(data, 'a_c0');
  const arpa = numericValue(data, 'a_arpa');
  const margin = numericValue(data, 'a_mg') / 100;
  const churn = numericValue(data, 'a_ch') / 100;
  const cac = numericValue(data, 'a_cac');
  label('Indicadores del negocio');
  table(['Indicador', 'Valor', 'Referencia'], [
    ['Clientes iniciales', nf(clients), 'Supuesto de partida'],
    ['Ingreso mensual', formatCurrency(clients * arpa), `${formatCurrency(arpa)} por cliente`],
    ['LTV : CAC', churn > 0 && cac > 0 ? `${((arpa * margin) / churn / cac).toFixed(1)}×` : '—', 'Habitual: 3 o más'],
    ['Recuperar el CAC', arpa * margin > 0 ? `${(cac / (arpa * margin)).toFixed(1)} meses` : '—', 'Habitual: menos de 12 meses'],
  ], [3, 2, 3]);
  label('Estructura de costos');
  const costs = Array.from({ length: 5 }, (_, i) => [data[`cn${i}`] || `Categoría ${i + 1}`, `${numericValue(data, `cp${i}`)} %`]);
  costs.push(['Total asignado', `${costs.reduce((t, _, i) => t + numericValue(data, `cp${i}`), 0).toFixed(1)} %`]);
  table(['Categoría', 'Porcentaje'], costs, [4, 1]);
  label('Tamaño de mercado');
  const tam = numericValue(data, 'm_tam');
  table(['Nivel', 'Cantidad', 'Descripción', '% del TAM'], [['tam', 'TAM · Mercado total'], ['sam', 'SAM · Mercado alcanzable'], ['som', 'SOM · Mercado objetivo']].map(([k, n]) => [n, nf(numericValue(data, `m_${k}`)), data[`md_${k}`] || '—', tam > 0 ? `${((numericValue(data, `m_${k}`) / tam) * 100).toFixed(1)} %` : '—']), [3, 2, 5, 2]);

  // ---------- Cuadros del Lean Canvas ----------
  canvas.forEach((block, index) => {
    page();
    heading(String(index + 1).padStart(2, '0'), block.title);
    label('Qué muestra');
    para(block.description);
    if (block.metrics.length) table(['Indicador', 'Valor', 'Tendencia'], block.metrics.map((m) => [m.title, m.value, m.trend]), [4, 2, 2]);
    block.charts.forEach(chart);
    block.tables.forEach((t) => {
      para(t.title, { bold: true, gap: 2 });
      table(t.headers, t.rows);
    });
    if (block.subFields.length) table(['Campo', 'Valor'], block.subFields.map((f) => [f.title, f.value]), [2, 5]);
    label('Interpretación');
    callout(`Implicación para ${empresa}`, block.content);
  });

  // ---------- Simulación ----------
  page();
  heading(String(canvas.length + 1).padStart(2, '0'), 'Simulación de contratación');
  const count = Math.min(6, Math.max(1, Number.parseInt(data.n, 10) || 2));
  const role = ['sales', 'support', 'development'].includes(data.role) ? data.role : 'sales';
  const withHire = runScenario(count, role, data);
  const without = runScenario(0, role, data);
  const investment = count * numericValue(data, 'sal') * 12;
  const net = withHire[11].cumulative - without[11].cumulative;
  const breakeven = withHire.findIndex((m, i) => i > 0 && m.cumulative >= without[i].cumulative) + 1;
  const signed = (v) => `${v < 0 ? '−' : '+'}${formatCurrency(Math.abs(v))}`;
  const rd = { sales: ['Ventas', 'Clientes nuevos por mes, por persona', 'ev', ''], support: ['Soporte', 'Reducción de la cancelación, por persona', 'es', ' pts'], development: ['Desarrollo', 'Aumento del ingreso por cliente, por persona', 'ed', ' ₡'] }[role];
  label('Qué muestra');
  para('Compara el resultado de 12 meses contratando personal frente a no hacerlo. La productividad es 0 % el primer mes, 50 % el segundo y 100 % desde el tercero; se descuentan sueldos, costos fijos y el costo de adquirir clientes. Los valores son de ejemplo, no una predicción.');
  label('Escenario y supuestos');
  table(['Supuesto', 'Valor'], [
    ['Empleados a contratar', String(count)],
    ['Rol', rd[0]],
    ['Costo mensual por persona', formatCurrency(numericValue(data, 'sal'))],
    [rd[1], `${numericValue(data, rd[2])}${rd[3]}`],
    ['Clientes iniciales', nf(clients)],
    ['Ingreso mensual por cliente', formatCurrency(arpa)],
    ['Margen bruto', `${numericValue(data, 'a_mg')} %`],
    ['Cancelación mensual', `${numericValue(data, 'a_ch')} %`],
    ['Clientes nuevos por mes (sin contratar)', nf(numericValue(data, 'a_nw'))],
    ['Costo por cliente nuevo (CAC)', formatCurrency(cac)],
    ['Costos fijos mensuales', formatCurrency(numericValue(data, 'a_fx'))],
  ], [4, 2]);
  label('Resultado');
  table(['Indicador', 'Valor'], [
    ['Sueldos en 12 meses', formatCurrency(investment)],
    ['Resultado adicional neto', signed(net)],
    ['Retorno sobre sueldos', investment > 0 ? `${net < 0 ? '−' : '+'}${Math.abs(Math.round((net / investment) * 100))} %` : '—'],
    ['Inversión recuperada', breakeven ? `Mes ${breakeven}` : 'Más de 12 meses'],
  ], [4, 2]);
  label('Detalle mensual');
  table(['Mes', 'Clientes', 'Ingreso mensual', 'Acum. con contratar', 'Acum. sin contratar', 'Neto'], withHire.map((m, i) => [String(i + 1), nf(m.clients), formatCurrency(m.revenue), formatCurrency(m.cumulative), formatCurrency(without[i].cumulative), signed(m.cumulative - without[i].cumulative)]), [1, 2, 3, 3, 3, 3]);

  // ---------- Indicadores clave ----------
  page();
  heading('', 'Indicadores clave');
  table(['Cuadro', 'Indicador', 'Valor', 'Tendencia'], canvas.flatMap((b) => b.metrics.map((m) => [b.title, m.title, m.value, m.trend])), [2, 4, 2, 2]);

  // ---------- Encabezado y pie ----------
  const pages = pdf.getNumberOfPages();
  for (let p = 2; p <= pages; p += 1) {
    pdf.setPage(p);
    pdf.setFillColor(...ACC);
    pdf.circle(L + 2, 12, 2, 'F');
    set(8.5, false, [60, 60, 60]);
    pdf.text(`Informe del Dashboard · ${empresa}`, R, 13, { align: 'right' });
    pdf.setDrawColor(...BLUE);
    pdf.setLineWidth(0.4);
    pdf.line(L, 282, R, 282);
    set(8.5, true, INK);
    pdf.text('Syderal Technologies · Confidencial', L, 288);
    pdf.text(`Página ${p} de ${pages}`, R, 288, { align: 'right' });
  }
  pdf.save(`informe-${empresa.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.pdf`);
}
