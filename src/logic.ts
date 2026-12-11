import { diasEntre } from './format'
import type {
  Ajuste,
  Calibres,
  CategoriaGasto,
  Collection,
  Db,
  Etapa,
  Expense,
  Finca,
  GradeId,
  Hen,
  MotivoAjuste,
  PresentacionId,
  Sale,
  VentaInput,
} from './types'

export const GRADE_IDS: GradeId[] = ['sin_pesar', 'c', 'b', 'a', 'aa', 'aaa', 'jumbo']

export const GRADES: { id: GradeId; label: string; rango: string }[] = [
  { id: 'sin_pesar', label: 'Sin pesar', rango: 'venta directa, sin balanza' },
  { id: 'c', label: 'C', rango: 'menos de 46 g' },
  { id: 'b', label: 'B', rango: '46 a 52,9 g' },
  { id: 'a', label: 'A', rango: '53 a 59,9 g' },
  { id: 'aa', label: 'AA', rango: '60 a 66,9 g' },
  { id: 'aaa', label: 'AAA', rango: '67 a 77,9 g' },
  { id: 'jumbo', label: 'Jumbo', rango: 'más de 78 g' },
]

export const PRESENTACIONES: { id: PresentacionId; label: string; huevos: number }[] = [
  { id: 'unidad', label: 'Unidad', huevos: 1 },
  { id: 'docena', label: 'Docena', huevos: 12 },
  { id: 'media_cubeta', label: 'Media cubeta', huevos: 15 },
  { id: 'cubeta', label: 'Cubeta', huevos: 30 },
]

export const ETAPAS: { id: Etapa; label: string; grupo: 'cria' | 'produccion' | 'pausa' | 'salida'; hint: string }[] = [
  { id: 'pollita', label: 'Pollita', grupo: 'cria', hint: 'Primeras semanas de vida. Todavía no pone.' },
  { id: 'levante', label: 'Levante', grupo: 'cria', hint: 'Está creciendo. En semicriollo la postura suele arrancar entre las 20 y las 24 semanas.' },
  { id: 'postura', label: 'Postura', grupo: 'produccion', hint: 'Está poniendo. Entra al control de cada día.' },
  { id: 'clueca', label: 'Clueca', grupo: 'pausa', hint: 'Se echó. Es una pausa natural y no entra al porcentaje.' },
  { id: 'muda', label: 'Muda', grupo: 'pausa', hint: 'Está cambiando pluma. La postura baja o se detiene.' },
  { id: 'enferma', label: 'Enferma', grupo: 'pausa', hint: 'Aparte del porcentaje mientras se recupera.' },
  { id: 'vendida', label: 'Vendida', grupo: 'salida', hint: 'Salió del plantel. Anota aquí lo que te pagaron.' },
  { id: 'muerta', label: 'Muerta', grupo: 'salida', hint: 'Baja del plantel.' },
  { id: 'descartada', label: 'Descartada', grupo: 'salida', hint: 'Se sacó por edad, baja postura o manejo.' },
]

export const CATEGORIAS: { id: CategoriaGasto; label: string; hint: string }[] = [
  { id: 'alimento', label: 'Alimento', hint: 'Concentrado, maíz, calcio. En la mayoría de fincas es el gasto más grande.' },
  { id: 'aves', label: 'Aves', hint: 'Compra de pollitas o gallinas de reemplazo.' },
  { id: 'salud', label: 'Salud', hint: 'Vacunas, desparasitantes y vitaminas.' },
  { id: 'empaque', label: 'Empaque', hint: 'Cubetas de cartón y bolsas.' },
  { id: 'cama', label: 'Cama y nidal', hint: 'Viruta, cascarilla de arroz o paja.' },
  { id: 'transporte', label: 'Transporte', hint: 'Llevar el huevo hasta el cliente.' },
  { id: 'servicios', label: 'Servicios', hint: 'Agua, luz y gas.' },
  { id: 'mano_obra', label: 'Mano de obra', hint: 'Jornales. El trabajo de la casa puede quedar en cero.' },
  { id: 'infraestructura', label: 'Galpón', hint: 'Arreglos, malla, nidales, comederos.' },
  { id: 'otro', label: 'Otro', hint: 'Lo que no encaje arriba.' },
]

export const MOTIVOS: { id: MotivoAjuste; label: string }[] = [
  { id: 'merma', label: 'Merma o rotura en bodega' },
  { id: 'regalo', label: 'Regalo o consumo no anotado' },
  { id: 'compost', label: 'Compost o descarte' },
  { id: 'limpieza', label: 'Limpieza en seco: pasan a vendibles' },
]

const CONSUMO_ORDEN: GradeId[] = ['sin_pesar', 'c', 'b', 'a', 'aa', 'aaa', 'jumbo']

export function emptyCalibres(): Calibres {
  return { sin_pesar: 0, c: 0, b: 0, a: 0, aa: 0, aaa: 0, jumbo: 0 }
}

export function emptyDb(): Db {
  return {
    version: 1,
    finca: {
      nombre: 'Mi gallinero',
      precios: { unidad: 0, docena: 0, media_cubeta: 0, cubeta: 0, segunda_unidad: 0 },
    },
    hens: [],
    collections: [],
    sales: [],
    expenses: [],
    otros: [],
    ajustes: [],
  }
}

export function etiquetaCalibre(id: GradeId): string {
  return GRADES.find((g) => g.id === id)?.label ?? id
}

export function etiquetaEtapa(id: Etapa): string {
  return ETAPAS.find((e) => e.id === id)?.label ?? id
}

export function etiquetaCategoria(id: CategoriaGasto): string {
  return CATEGORIAS.find((c) => c.id === id)?.label ?? id
}

export function etiquetaPresentacion(id: PresentacionId): string {
  return PRESENTACIONES.find((p) => p.id === id)?.label ?? id
}

export function huevosPresentacion(id: PresentacionId): number {
  return PRESENTACIONES.find((p) => p.id === id)?.huevos ?? 1
}

export function sumCalibres(c: Calibres | undefined): number {
  if (!c) return 0
  return GRADE_IDS.reduce((acc, id) => acc + Math.max(0, Number(c[id]) || 0), 0)
}

export function cmpNumero(a: string, b: string): number {
  const na = Number(a)
  const nb = Number(b)
  if (a.trim() !== '' && b.trim() !== '' && Number.isFinite(na) && Number.isFinite(nb)) return na - nb
  return a.localeCompare(b, 'es')
}

export function siguienteNumero(hens: Hen[]): string {
  const nums = hens.map((h) => Number(h.numero)).filter((n) => Number.isFinite(n))
  const max = nums.length ? Math.max(...nums) : 0
  return String(max + 1)
}

export function estaActiva(h: Hen): boolean {
  return h.etapa !== 'vendida' && h.etapa !== 'muerta' && h.etapa !== 'descartada'
}

export function semanas(desde: string, hasta: string): number | null {
  if (!desde) return null
  const dias = diasEntre(desde, hasta)
  if (dias < 0) return null
  return Math.floor(dias / 7)
}

export function hensDelDia(hens: Hen[], fecha: string): Hen[] {
  return hens
    .filter((h) => h.fechaIngreso <= fecha)
    .filter((h) => h.etapa === 'postura' || h.etapa === 'clueca' || h.etapa === 'muda' || h.etapa === 'enferma')
    .sort((a, b) => cmpNumero(a.numero, b.numero))
}

export function vendibleNeto(c: Collection): Calibres {
  const g = emptyCalibres()
  for (const id of GRADE_IDS) g[id] = Math.max(0, Number(c.calibres?.[id]) || 0)
  let rest = Math.max(0, Number(c.consumo) || 0)
  for (const id of CONSUMO_ORDEN) {
    const take = Math.min(g[id], rest)
    g[id] -= take
    rest -= take
  }
  return g
}

export function huevosDelDia(c: Pick<Collection, 'calibres' | 'sucios' | 'fisurados' | 'rotos' | 'deformes'>): number {
  return sumCalibres(c.calibres) + (c.sucios || 0) + (c.fisurados || 0) + (c.rotos || 0) + (c.deformes || 0)
}

export function buenosDelDia(c: Collection): number {
  return sumCalibres(c.calibres)
}

export interface PosturaDia {
  base: number
  huevos: number
  marcas: number
  pct: number | null
}

export function posturaDelDia(c: Collection, hens: Hen[]): PosturaDia {
  const porId = new Map(hens.map((h) => [h.id, h]))
  let base = 0
  let marcas = 0
  for (const row of c.porGallina) {
    const hen = porId.get(row.henId)
    const cuenta = row.cuenta ?? hen?.etapa === 'postura'
    if (!cuenta) continue
    base += 1
    if (row.puso) marcas += 1
  }
  const huevos = huevosDelDia(c)
  return { base, huevos, marcas, pct: base > 0 ? (huevos / base) * 100 : null }
}

export function lecturaPostura(pct: number | null): { tono: 'vacio' | 'bajo' | 'ok' | 'alto'; texto: string } {
  if (pct == null) return { tono: 'vacio', texto: 'Todavía no hay recolección para calcularla.' }
  if (pct < 40) return { tono: 'bajo', texto: 'Por debajo del rango visto en criollas de pastoreo (40% a 73%).' }
  if (pct <= 73) return { tono: 'ok', texto: 'Dentro del rango medido en criollas de campo (40% a 73%).' }
  return { tono: 'alto', texto: 'Por encima de esa referencia de campo.' }
}

export interface Lote {
  fecha: string
  calibre: GradeId
  cantidad: number
}

export function balanceCalibre(db: Db): Calibres {
  const bal = emptyCalibres()
  for (const c of db.collections) {
    const neto = vendibleNeto(c)
    for (const g of GRADE_IDS) bal[g] += neto[g]
  }
  for (const a of db.ajustes) {
    if (a.motivo === 'limpieza') bal.sin_pesar += a.cantidad
    else if (a.origen !== 'segunda') bal[a.origen] -= a.cantidad
  }
  for (const s of db.sales) {
    if (s.calidad !== 'vendible') continue
    for (const g of GRADE_IDS) bal[g] -= Number(s.desglose?.[g]) || 0
  }
  return bal
}

export function totalVendible(bal: Calibres): number {
  return GRADE_IDS.reduce((acc, id) => acc + bal[id], 0)
}

export function stockSegunda(db: Db): number {
  let n = db.collections.reduce((acc, c) => acc + (Number(c.sucios) || 0), 0)
  for (const s of db.sales) if (s.calidad === 'segunda') n -= s.huevos
  for (const a of db.ajustes) {
    if (a.motivo === 'limpieza' || a.origen === 'segunda') n -= a.cantidad
  }
  return n
}

export function lotesVendibles(db: Db): Lote[] {
  const grupos: Record<GradeId, Lote[]> = {
    sin_pesar: [],
    c: [],
    b: [],
    a: [],
    aa: [],
    aaa: [],
    jumbo: [],
  }
  const cols = [...db.collections].sort((a, b) => a.fecha.localeCompare(b.fecha))
  for (const c of cols) {
    const neto = vendibleNeto(c)
    for (const g of GRADE_IDS) {
      if (neto[g] > 0) grupos[g].push({ fecha: c.fecha, calibre: g, cantidad: neto[g] })
    }
  }
  const limpiezas = [...db.ajustes]
    .filter((a) => a.motivo === 'limpieza' && a.cantidad > 0)
    .sort((a, b) => a.fecha.localeCompare(b.fecha))
  for (const a of limpiezas) {
    grupos.sin_pesar.push({ fecha: a.fecha, calibre: 'sin_pesar', cantidad: a.cantidad })
    grupos.sin_pesar.sort((a, b) => a.fecha.localeCompare(b.fecha))
  }
  const retirar = emptyCalibres()
  for (const s of db.sales) {
    if (s.calidad !== 'vendible') continue
    for (const g of GRADE_IDS) retirar[g] += Number(s.desglose?.[g]) || 0
  }
  for (const a of db.ajustes) {
    if (a.motivo !== 'limpieza' && a.origen !== 'segunda') retirar[a.origen] += a.cantidad
  }
  const restantes: Lote[] = []
  for (const g of GRADE_IDS) {
    let need = retirar[g]
    for (const lote of grupos[g]) {
      if (need <= 0) {
        restantes.push({ ...lote })
        continue
      }
      if (lote.cantidad <= need) {
        need -= lote.cantidad
        continue
      }
      restantes.push({ ...lote, cantidad: lote.cantidad - need })
      need = 0
    }
  }
  return restantes.sort(
    (a, b) => a.fecha.localeCompare(b.fecha) || GRADE_IDS.indexOf(a.calibre) - GRADE_IDS.indexOf(b.calibre),
  )
}

export function huevoMasViejo(db: Db, hoy: string): { fecha: string; dias: number; cantidad: number } | null {
  const lotes = lotesVendibles(db)
  if (!lotes.length) return null
  const fecha = lotes[0].fecha
  const cantidad = lotes.filter((l) => l.fecha === fecha).reduce((acc, l) => acc + l.cantidad, 0)
  return { fecha, dias: diasEntre(fecha, hoy), cantidad }
}

export function textoExistencia(n: number): string {
  if (n < 0) return `${n} huevos: el inventario quedó por debajo de cero`
  if (n === 0) return 'Sin huevos vendibles'
  const cubetas = Math.floor(n / 30)
  const resto = n % 30
  if (cubetas === 0) return `${n} ${n === 1 ? 'huevo' : 'huevos'}`
  const cubetaTxt = `${cubetas} ${cubetas === 1 ? 'cubeta' : 'cubetas'}`
  if (resto === 0) return `${n} huevos · ${cubetaTxt}`
  return `${n} huevos · ${cubetaTxt} y ${resto} sueltos`
}

export function asignarPeps(
  db: Db,
  huevos: number,
  calibre: GradeId | 'mixto',
): { ok: true; desglose: Calibres } | { ok: false; error: string } {
  if (!Number.isFinite(huevos) || huevos <= 0) {
    return { ok: false, error: 'La cantidad de huevos tiene que ser mayor que cero.' }
  }
  const desglose = emptyCalibres()
  if (calibre === 'mixto') {
    let need = huevos
    for (const lote of lotesVendibles(db)) {
      const take = Math.min(lote.cantidad, need)
      desglose[lote.calibre] += take
      need -= take
      if (need === 0) break
    }
    if (need > 0) {
      const hay = huevos - need
      return { ok: false, error: `En bodega hay ${hay} ${hay === 1 ? 'huevo vendible' : 'huevos vendibles'}.` }
    }
    return { ok: true, desglose }
  }
  const hay = balanceCalibre(db)[calibre]
  if (hay < huevos) {
    return { ok: false, error: `De ${etiquetaCalibre(calibre)} hay ${Math.max(0, hay)}.` }
  }
  desglose[calibre] = huevos
  return { ok: true, desglose }
}

export function validarVenta(db: Db, input: VentaInput): { ok: true; sale: Omit<Sale, 'id'> } | { ok: false; error: string } {
  if (!input.fecha) return { ok: false, error: 'Falta la fecha.' }
  if (!Number.isFinite(input.cantidad) || input.cantidad <= 0) {
    return { ok: false, error: 'Indica cuántas unidades, docenas o cubetas salen.' }
  }
  if (input.cantidad > 10000) return { ok: false, error: 'Esa cantidad no parece de esta finca.' }
  if (!Number.isFinite(input.precioUnitario) || input.precioUnitario < 0) {
    return { ok: false, error: 'El precio no puede ser negativo.' }
  }
  const huevos = huevosPresentacion(input.presentacion) * input.cantidad
  if (input.calidad === 'segunda') {
    const hay = stockSegunda(db)
    if (hay < huevos) return { ok: false, error: `De segunda hay ${Math.max(0, hay)} huevos.` }
    return {
      ok: true,
      sale: {
        fecha: input.fecha,
        cliente: input.cliente.trim() || 'Mostrador',
        presentacion: input.presentacion,
        cantidad: input.cantidad,
        precioUnitario: input.precioUnitario,
        total: input.precioUnitario * input.cantidad,
        huevos,
        calidad: 'segunda',
        desglose: emptyCalibres(),
        pago: input.pago,
        cobrado: input.pago !== 'fiado',
        notas: input.notas.trim(),
      },
    }
  }
  const asignado = asignarPeps(db, huevos, input.calibre)
  if (!asignado.ok) return asignado
  return {
    ok: true,
    sale: {
      fecha: input.fecha,
      cliente: input.cliente.trim() || 'Mostrador',
      presentacion: input.presentacion,
      cantidad: input.cantidad,
      precioUnitario: input.precioUnitario,
      total: input.precioUnitario * input.cantidad,
      huevos,
      calidad: 'vendible',
      desglose: asignado.desglose,
      pago: input.pago,
      cobrado: input.pago !== 'fiado',
      notas: input.notas.trim(),
    },
  }
}

export function validarRecoleccion(c: Omit<Collection, 'id'>): string | null {
  if (!c.fecha) return 'Falta la fecha.'
  const campos = [c.sucios, c.fisurados, c.rotos, c.deformes, c.consumo, ...GRADE_IDS.map((id) => c.calibres[id])]
  if (campos.some((n) => !Number.isFinite(n) || n < 0)) return 'Las cantidades no pueden ser negativas.'
  if (c.consumo > sumCalibres(c.calibres)) {
    return 'Lo que se queda en la casa no puede ser mayor que los huevos buenos.'
  }
  const total = huevosDelDia(c)
  const alguna = c.porGallina.some((p) => p.puso)
  if (total === 0 && !alguna) return 'Anota los huevos del día o marca qué gallina puso.'
  return null
}

export function validarGallina(db: Db, hen: Hen): string | null {
  if (!hen.numero.trim()) return 'Escribe el número de la gallina.'
  if (!hen.fechaIngreso) return 'Falta la fecha en que llegó.'
  const dup = db.hens.some(
    (h) => h.id !== hen.id && h.numero.trim().toLowerCase() === hen.numero.trim().toLowerCase(),
  )
  if (dup) return `Ya existe la gallina número ${hen.numero.trim()}.`
  if (!estaActiva(hen) && !hen.fechaBaja) return 'Falta la fecha en que salió.'
  if (hen.valorVenta < 0) return 'El valor de venta no puede ser negativo.'
  return null
}

export function validarAjuste(db: Db, a: Omit<Ajuste, 'id'>): string | null {
  if (!a.fecha) return 'Falta la fecha.'
  if (!Number.isFinite(a.cantidad) || a.cantidad <= 0) return 'Indica cuántos huevos salen.'
  if (a.motivo === 'limpieza') {
    const hay = stockSegunda(db)
    if (hay < a.cantidad) return `Solo hay ${Math.max(0, hay)} huevos sucios para limpiar.`
    return null
  }
  if (a.origen === 'segunda') {
    const hay = stockSegunda(db)
    if (hay < a.cantidad) return `De segunda hay ${Math.max(0, hay)}.`
    return null
  }
  const hay = balanceCalibre(db)[a.origen]
  if (hay < a.cantidad) return `De ${etiquetaCalibre(a.origen)} hay ${Math.max(0, hay)}.`
  return null
}

export interface HenStats {
  dias: number
  puso: number
  pct: number | null
  racha: number
}

export function henStats(db: Db, hen: Hen): HenStats {
  const orden = [...db.collections].sort((a, b) => a.fecha.localeCompare(b.fecha))
  let dias = 0
  let puso = 0
  for (const c of orden) {
    const row = c.porGallina.find((p) => p.henId === hen.id)
    if (!row || row.cuenta === false) continue
    dias += 1
    if (row.puso) puso += 1
  }
  let racha = 0
  const recientes = [...orden].reverse()
  for (const c of recientes) {
    const row = c.porGallina.find((p) => p.henId === hen.id)
    if (!row || row.cuenta === false) continue
    if (!row.puso) break
    racha += 1
  }
  return { dias, puso, pct: dias > 0 ? (puso / dias) * 100 : null, racha }
}

export interface Ranking {
  hen: Hen
  dias: number
  puso: number
  pct: number
}

export function rankingMes(db: Db, ym: string): Ranking[] {
  const cols = db.collections.filter((c) => c.fecha.startsWith(ym))
  return db.hens
    .map((hen) => {
      let dias = 0
      let puso = 0
      for (const c of cols) {
        const row = c.porGallina.find((p) => p.henId === hen.id)
        if (!row || row.cuenta === false) continue
        dias += 1
        if (row.puso) puso += 1
      }
      return { hen, dias, puso, pct: dias > 0 ? (puso / dias) * 100 : 0 }
    })
    .filter((r) => r.dias > 0)
    .sort((a, b) => b.puso - a.puso || b.pct - a.pct)
}

export function porCobrarTotal(db: Db): number {
  return db.sales.filter((s) => s.pago === 'fiado' && !s.cobrado).reduce((acc, s) => acc + s.total, 0)
}

export interface ResumenMes {
  ventas: number
  cobradoVentas: number
  porCobrarMes: number
  gastos: number
  gastoAlimento: number
  otros: number
  ventaAves: number
  ingresos: number
  resultado: number
  entroCaja: number
  quedoCaja: number
  huevosBuenos: number
  huevosVendidos: number
  consumo: number
  costoPorHuevo: number | null
}

export function ventasAvesMes(db: Db, ym: string): { hen: Hen; monto: number }[] {
  return db.hens
    .filter((h) => h.etapa === 'vendida' && h.valorVenta > 0 && h.fechaBaja.startsWith(ym))
    .map((h) => ({ hen: h, monto: h.valorVenta }))
}

export function resumenMes(db: Db, ym: string): ResumenMes {
  const sales = db.sales.filter((s) => s.fecha.startsWith(ym))
  const expenses = db.expenses.filter((g) => g.fecha.startsWith(ym))
  const otros = db.otros.filter((o) => o.fecha.startsWith(ym))
  const cols = db.collections.filter((c) => c.fecha.startsWith(ym))
  const ventas = sales.reduce((acc, s) => acc + s.total, 0)
  const cobradoVentas = sales.filter((s) => s.cobrado).reduce((acc, s) => acc + s.total, 0)
  const porCobrarMes = sales.filter((s) => s.pago === 'fiado' && !s.cobrado).reduce((acc, s) => acc + s.total, 0)
  const gastos = expenses.reduce((acc, g) => acc + g.monto, 0)
  const gastoAlimento = expenses.filter((g) => g.categoria === 'alimento').reduce((acc, g) => acc + g.monto, 0)
  const otrosMonto = otros.reduce((acc, o) => acc + o.monto, 0)
  const ventaAves = ventasAvesMes(db, ym).reduce((acc, v) => acc + v.monto, 0)
  const ingresos = ventas + otrosMonto + ventaAves
  const entroCaja = cobradoVentas + otrosMonto + ventaAves
  const huevosBuenos = cols.reduce((acc, c) => acc + buenosDelDia(c), 0)
  const huevosVendidos = sales.reduce((acc, s) => acc + s.huevos, 0)
  const consumo = cols.reduce((acc, c) => acc + (c.consumo || 0), 0)
  return {
    ventas,
    cobradoVentas,
    porCobrarMes,
    gastos,
    gastoAlimento,
    otros: otrosMonto,
    ventaAves,
    ingresos,
    resultado: ingresos - gastos,
    entroCaja,
    quedoCaja: entroCaja - gastos,
    huevosBuenos,
    huevosVendidos,
    consumo,
    costoPorHuevo: huevosBuenos > 0 ? gastos / huevosBuenos : null,
  }
}

export function precioSugerido(finca: Finca, presentacion: PresentacionId, calidad: 'vendible' | 'segunda'): number {
  if (calidad === 'segunda') return finca.precios.segunda_unidad * huevosPresentacion(presentacion)
  return finca.precios[presentacion] || 0
}

export function normalizeDb(raw: unknown): Db | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Partial<Db>
  if (o.version !== 1) return null
  if (!Array.isArray(o.hens) || !Array.isArray(o.collections) || !Array.isArray(o.sales)) return null
  const base = emptyDb()
  const precios = { ...base.finca.precios, ...(o.finca?.precios ?? {}) }
  return {
    version: 1,
    finca: {
      nombre: typeof o.finca?.nombre === 'string' && o.finca.nombre.trim() ? o.finca.nombre.trim() : base.finca.nombre,
      precios,
    },
    hens: o.hens,
    collections: o.collections,
    sales: o.sales,
    expenses: Array.isArray(o.expenses) ? o.expenses : [],
    otros: Array.isArray(o.otros) ? o.otros : [],
    ajustes: Array.isArray(o.ajustes) ? o.ajustes : [],
  }
}

export function gastoEtiqueta(g: Expense): string {
  return g.concepto.trim() || etiquetaCategoria(g.categoria)
}

export function motivoEtiqueta(id: MotivoAjuste): string {
  return MOTIVOS.find((m) => m.id === id)?.label ?? id
}
