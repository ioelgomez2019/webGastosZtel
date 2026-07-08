'use strict';

/**
 * Servicio de Dashboard (modulo 7).
 * Calcula totales, agrupaciones y tendencias a partir de los gastos visibles
 * para el actor (respeta la visibilidad por rol de expenseService).
 */

const expenseService = require('./expenseService');
const { periodFlags, monthKey, dayjs } = require('../utils/dates');

/** Agrupa sumas de monto por una clave. */
function sumBy(expenses, keyField) {
  const map = new Map();
  for (const e of expenses) {
    const key = e[keyField] || 'Sin definir';
    map.set(key, (map.get(key) || 0) + Number(e.monto || 0));
  }
  return [...map.entries()]
    .map(([label, total]) => ({ label, total: Math.round(total * 100) / 100 }))
    .sort((a, b) => b.total - a.total);
}

function topN(list, n = 5) {
  return list.slice(0, n);
}

module.exports = {
  async summary(actor, filters = {}) {
    const expenses = await expenseService.list(actor, filters);

    const totals = { diario: 0, semanal: 0, mensual: 0, anual: 0, general: 0 };
    for (const e of expenses) {
      const monto = Number(e.monto || 0);
      const flags = periodFlags(e.fecha);
      totals.general += monto;
      if (flags.isToday) totals.diario += monto;
      if (flags.isThisWeek) totals.semanal += monto;
      if (flags.isThisMonth) totals.mensual += monto;
      if (flags.isThisYear) totals.anual += monto;
    }
    Object.keys(totals).forEach((k) => {
      totals[k] = Math.round(totals[k] * 100) / 100;
    });

    const porCategoria = sumBy(expenses, 'categoria');
    const porTienda = sumBy(expenses, 'tienda');
    const porUsuario = sumBy(expenses, 'usuario');

    // Tendencia diaria de los ultimos 30 dias.
    const dailyMap = new Map();
    for (let i = 29; i >= 0; i -= 1) {
      dailyMap.set(dayjs().subtract(i, 'day').format('YYYY-MM-DD'), 0);
    }
    for (const e of expenses) {
      if (dailyMap.has(e.fecha)) {
        dailyMap.set(e.fecha, dailyMap.get(e.fecha) + Number(e.monto || 0));
      }
    }
    const tendenciaDiaria = [...dailyMap.entries()].map(([label, total]) => ({
      label,
      total: Math.round(total * 100) / 100,
    }));

    // Tendencia mensual de los ultimos 12 meses.
    const monthMap = new Map();
    for (let i = 11; i >= 0; i -= 1) {
      monthMap.set(dayjs().subtract(i, 'month').format('YYYY-MM'), 0);
    }
    for (const e of expenses) {
      const mk = monthKey(e.fecha);
      if (monthMap.has(mk)) {
        monthMap.set(mk, monthMap.get(mk) + Number(e.monto || 0));
      }
    }
    const tendenciaMensual = [...monthMap.entries()].map(([label, total]) => ({
      label,
      total: Math.round(total * 100) / 100,
    }));

    return {
      totals,
      count: expenses.length,
      porCategoria,
      porTienda,
      porUsuario,
      topCategorias: topN(porCategoria),
      topTiendas: topN(porTienda),
      topUsuarios: topN(porUsuario),
      tendenciaDiaria,
      tendenciaMensual,
    };
  },
};
