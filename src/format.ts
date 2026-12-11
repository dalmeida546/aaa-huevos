export function todayISO(): string {
  const d = new Date()
  const z = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`
}

export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y || 1970, (m || 1) - 1, d || 1)
}

export function diasEntre(desde: string, hasta: string): number {
  const ms = parseISO(hasta).getTime() - parseISO(desde).getTime()
  return Math.round(ms / 86_400_000)
}

export function money(n: number): string {
  const v = Number.isFinite(n) ? n : 0
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(v)
}

export function fechaLarga(iso: string): string {
  return parseISO(iso).toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export function fechaCorta(iso: string): string {
  return parseISO(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
}

export function mesLargo(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  const texto = new Date(y || 1970, (m || 1) - 1, 1).toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  })
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function nHuevos(n: number): string {
  return `${n} ${Math.abs(n) === 1 ? 'huevo' : 'huevos'}`
}

export function pct(n: number | null): string {
  if (n == null || Number.isNaN(n)) return '—'
  return `${Math.round(n)}%`
}

export function entero(v: string): number {
  const n = Number(v)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
}

export function plata(v: string): number {
  const n = Number(v)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.round(n)
}
