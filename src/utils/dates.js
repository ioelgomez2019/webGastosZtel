'use strict';

const dayjs = require('dayjs');
const isoWeek = require('dayjs/plugin/isoWeek');

dayjs.extend(isoWeek);

/** Fecha actual en formato YYYY-MM-DD. */
function today() {
  return dayjs().format('YYYY-MM-DD');
}

/** Hora actual en formato HH:mm:ss. */
function now() {
  return dayjs().format('HH:mm:ss');
}

/** Timestamp ISO completo. */
function isoNow() {
  return new Date().toISOString();
}

/**
 * Determina a que "cubetas" temporales pertenece una fecha respecto a hoy.
 * Devuelve flags usados por el dashboard para totales rapidos.
 */
function periodFlags(dateStr) {
  const d = dayjs(dateStr);
  if (!d.isValid()) {
    return { isToday: false, isThisWeek: false, isThisMonth: false, isThisYear: false };
  }
  const ref = dayjs();
  return {
    isToday: d.isSame(ref, 'day'),
    isThisWeek: d.isoWeek() === ref.isoWeek() && d.isSame(ref, 'year'),
    isThisMonth: d.isSame(ref, 'month'),
    isThisYear: d.isSame(ref, 'year'),
  };
}

/** Clave de mes (YYYY-MM) para agrupaciones de tendencia. */
function monthKey(dateStr) {
  const d = dayjs(dateStr);
  return d.isValid() ? d.format('YYYY-MM') : 'invalid';
}

module.exports = { today, now, isoNow, periodFlags, monthKey, dayjs };
