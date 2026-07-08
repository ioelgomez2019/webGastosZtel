'use strict';

/**
 * Servicio de Reportes (modulo 8).
 * Genera reportes de gastos en CSV, Excel (xlsx) y PDF a partir de los gastos
 * visibles para el actor. Devuelve buffers/strings listos para descargar.
 */

const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');
const expenseService = require('./expenseService');
const configService = require('./configService');

const HEADERS = [
  { key: 'fecha', label: 'Fecha' },
  { key: 'hora', label: 'Hora' },
  { key: 'usuario', label: 'Usuario' },
  { key: 'tienda', label: 'Tienda' },
  { key: 'categoria', label: 'Categoria' },
  { key: 'monto', label: 'Monto' },
  { key: 'estado', label: 'Estado' },
  { key: 'descripcion', label: 'Descripcion' },
];

async function getRows(actor, filters) {
  return expenseService.list(actor, filters);
}

function csvEscape(value) {
  const s = value === null || value === undefined ? '' : String(value);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** Formatea un monto segun la config (locale, decimales, simbolo). */
function fmtMoney(n, cfg) {
  const dec = cfg.decimales != null ? Number(cfg.decimales) : 0;
  const val = Number(n || 0).toLocaleString(cfg.locale || 'es-CL', {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });
  return `${cfg.simboloMoneda} ${val}`;
}

/** Formato numerico de Excel acorde a los decimales configurados. */
function excelNumFmt(cfg) {
  const dec = cfg.decimales != null ? Number(cfg.decimales) : 0;
  const decimals = dec > 0 ? `.${'0'.repeat(dec)}` : '';
  return `"${cfg.simboloMoneda}" #,##0${decimals}`;
}

module.exports = {
  async csv(actor, filters) {
    const rows = await getRows(actor, filters);
    const head = HEADERS.map((h) => h.label).join(',');
    const body = rows
      .map((r) => HEADERS.map((h) => csvEscape(r[h.key])).join(','))
      .join('\n');
    return `﻿${head}\n${body}`; // BOM para acentos en Excel
  },

  async excel(actor, filters) {
    const rows = await getRows(actor, filters);
    const cfg = await configService.get();
    const wb = new ExcelJS.Workbook();
    wb.creator = 'WebGastosZtel';
    const ws = wb.addWorksheet('Gastos');

    ws.columns = HEADERS.map((h) => ({
      header: h.label,
      key: h.key,
      width: h.key === 'descripcion' ? 40 : 16,
    }));
    ws.getRow(1).font = { bold: true };
    ws.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2D3748' },
    };
    ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    rows.forEach((r) => ws.addRow(r));

    // Total
    const total = rows.reduce((acc, r) => acc + Number(r.monto || 0), 0);
    const totalRow = ws.addRow({ categoria: 'TOTAL', monto: Math.round(total * 100) / 100 });
    totalRow.font = { bold: true };
    ws.getColumn('monto').numFmt = excelNumFmt(cfg);

    return wb.xlsx.writeBuffer();
  },

  async pdf(actor, filters) {
    const rows = await getRows(actor, filters);
    const cfg = await configService.get();

    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 30 });
      const chunks = [];
      doc.on('data', (c) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Encabezado
      doc.fontSize(18).fillColor('#2D3748').text(cfg.nombreEmpresa, { align: 'left' });
      doc.fontSize(12).fillColor('#555').text('Reporte de Gastos', { align: 'left' });
      doc.fontSize(9).fillColor('#888').text(`Generado: ${new Date().toLocaleString()}`);
      doc.moveDown(0.5);

      // Tabla
      const cols = [
        { key: 'fecha', label: 'Fecha', w: 60 },
        { key: 'usuario', label: 'Usuario', w: 90 },
        { key: 'tienda', label: 'Tienda', w: 90 },
        { key: 'categoria', label: 'Categoria', w: 90 },
        { key: 'monto', label: 'Monto', w: 70 },
        { key: 'estado', label: 'Estado', w: 70 },
        { key: 'descripcion', label: 'Descripcion', w: 240 },
      ];
      const startX = doc.x;
      let y = doc.y + 5;

      const drawRow = (record, isHeader) => {
        let x = startX;
        doc.fontSize(9).fillColor(isHeader ? '#FFFFFF' : '#000000');
        if (isHeader) {
          doc.rect(startX, y - 2, cols.reduce((a, c) => a + c.w, 0), 16).fill('#2D3748');
          doc.fillColor('#FFFFFF');
        }
        cols.forEach((c) => {
          let val = isHeader ? c.label : record[c.key];
          if (!isHeader && c.key === 'monto') {
            val = fmtMoney(record.monto, cfg);
          }
          doc.text(String(val === undefined || val === null ? '' : val), x + 2, y, {
            width: c.w - 4,
            ellipsis: true,
            lineBreak: false,
          });
          x += c.w;
        });
        y += 16;
      };

      drawRow(null, true);
      let total = 0;
      rows.forEach((r) => {
        if (y > doc.page.height - 50) {
          doc.addPage();
          y = 40;
          drawRow(null, true);
        }
        drawRow(r, false);
        total += Number(r.monto || 0);
      });

      doc.moveTo(startX, y).lineTo(startX + cols.reduce((a, c) => a + c.w, 0), y).stroke('#ccc');
      y += 6;
      doc
        .fontSize(11)
        .fillColor('#2D3748')
        .text(`TOTAL: ${fmtMoney(total, cfg)}   (${rows.length} registros)`, startX, y);

      doc.end();
    });
  },
};
