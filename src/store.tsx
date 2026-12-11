import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Ajuste, Collection, Db, Expense, Finca, Hen, OtroIngreso, VentaInput } from './types'
import {
  emptyDb,
  normalizeDb,
  validarAjuste,
  validarGallina,
  validarRecoleccion,
  validarVenta,
} from './logic'

const KEY = 'aaa-huevos-v1'

function load(): Db {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyDb()
    return normalizeDb(JSON.parse(raw)) ?? emptyDb()
  } catch {
    return emptyDb()
  }
}

function uid(): string {
  return crypto.randomUUID()
}

interface Store {
  db: Db
  guardarGallina: (hen: Hen) => string | null
  eliminarGallina: (id: string) => void
  guardarRecoleccion: (c: Omit<Collection, 'id'>) => string | null
  borrarRecoleccion: (fecha: string) => void
  registrarVenta: (input: VentaInput) => string | null
  marcarCobrado: (id: string, cobrado: boolean) => void
  borrarVenta: (id: string) => void
  registrarGasto: (g: Omit<Expense, 'id'>) => string | null
  borrarGasto: (id: string) => void
  registrarOtro: (o: Omit<OtroIngreso, 'id'>) => string | null
  borrarOtro: (id: string) => void
  registrarAjuste: (a: Omit<Ajuste, 'id'>) => string | null
  borrarAjuste: (id: string) => void
  actualizarFinca: (finca: Finca) => void
  importar: (raw: unknown) => string | null
  vaciar: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<Db>(() => load())

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(db))
  }, [db])

  const api: Store = {
    db,
    guardarGallina(hen) {
      const limpia: Hen = {
        ...hen,
        numero: hen.numero.trim(),
        nombre: hen.nombre.trim(),
        notas: hen.notas.trim(),
        motivoBaja: hen.motivoBaja.trim(),
        valorVenta: hen.etapa === 'vendida' ? hen.valorVenta : 0,
      }
      const error = validarGallina(db, limpia)
      if (error) return error
      setDb((prev) => {
        const existe = prev.hens.some((h) => h.id === limpia.id)
        return {
          ...prev,
          hens: existe ? prev.hens.map((h) => (h.id === limpia.id ? limpia : h)) : [...prev.hens, limpia],
        }
      })
      return null
    },
    eliminarGallina(id) {
      setDb((prev) => ({
        ...prev,
        hens: prev.hens.filter((h) => h.id !== id),
        collections: prev.collections.map((c) => ({
          ...c,
          porGallina: c.porGallina.filter((p) => p.henId !== id),
        })),
      }))
    },
    guardarRecoleccion(c) {
      const error = validarRecoleccion(c)
      if (error) return error
      setDb((prev) => {
        const anterior = prev.collections.find((x) => x.fecha === c.fecha)
        const item: Collection = { ...c, id: anterior?.id ?? uid() }
        const collections = anterior
          ? prev.collections.map((x) => (x.fecha === c.fecha ? item : x))
          : [...prev.collections, item]
        return { ...prev, collections }
      })
      return null
    },
    borrarRecoleccion(fecha) {
      setDb((prev) => ({ ...prev, collections: prev.collections.filter((c) => c.fecha !== fecha) }))
    },
    registrarVenta(input) {
      const result = validarVenta(db, input)
      if (!result.ok) return result.error
      setDb((prev) => ({ ...prev, sales: [...prev.sales, { ...result.sale, id: uid() }] }))
      return null
    },
    marcarCobrado(id, cobrado) {
      setDb((prev) => ({
        ...prev,
        sales: prev.sales.map((s) => (s.id === id ? { ...s, cobrado } : s)),
      }))
    },
    borrarVenta(id) {
      setDb((prev) => ({ ...prev, sales: prev.sales.filter((s) => s.id !== id) }))
    },
    registrarGasto(g) {
      if (!g.fecha) return 'Falta la fecha.'
      if (!g.concepto.trim()) return 'Escribe en qué se fue la plata.'
      if (!Number.isFinite(g.monto) || g.monto <= 0) return 'El gasto tiene que ser mayor que cero.'
      setDb((prev) => ({
        ...prev,
        expenses: [...prev.expenses, { ...g, id: uid(), concepto: g.concepto.trim(), notas: g.notas.trim() }],
      }))
      return null
    },
    borrarGasto(id) {
      setDb((prev) => ({ ...prev, expenses: prev.expenses.filter((g) => g.id !== id) }))
    },
    registrarOtro(o) {
      if (!o.fecha) return 'Falta la fecha.'
      if (!o.detalle.trim()) return 'Escribe de dónde salió ese ingreso.'
      if (!Number.isFinite(o.monto) || o.monto <= 0) return 'El ingreso tiene que ser mayor que cero.'
      setDb((prev) => ({
        ...prev,
        otros: [...prev.otros, { ...o, id: uid(), detalle: o.detalle.trim() }],
      }))
      return null
    },
    borrarOtro(id) {
      setDb((prev) => ({ ...prev, otros: prev.otros.filter((o) => o.id !== id) }))
    },
    registrarAjuste(a) {
      const error = validarAjuste(db, a)
      if (error) return error
      const item: Ajuste = {
        ...a,
        id: uid(),
        origen: a.motivo === 'limpieza' ? 'segunda' : a.origen,
        notas: a.notas.trim(),
      }
      setDb((prev) => ({ ...prev, ajustes: [...prev.ajustes, item] }))
      return null
    },
    borrarAjuste(id) {
      setDb((prev) => ({ ...prev, ajustes: prev.ajustes.filter((a) => a.id !== id) }))
    },
    actualizarFinca(finca) {
      setDb((prev) => ({
        ...prev,
        finca: { ...finca, nombre: finca.nombre.trim() || 'Mi gallinero' },
      }))
    },
    importar(raw) {
      const next = normalizeDb(raw)
      if (!next) return 'Ese archivo no es una copia de AAA Huevos.'
      setDb(next)
      return null
    },
    vaciar() {
      setDb(emptyDb())
    },
  }

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const store = useContext(Ctx)
  if (!store) throw new Error('Falta el almacén de la finca')
  return store
}

export function nuevaGallina(parcial: Partial<Hen> & Pick<Hen, 'numero' | 'fechaIngreso'>): Hen {
  return {
    id: uid(),
    numero: parcial.numero,
    nombre: parcial.nombre ?? '',
    fechaIngreso: parcial.fechaIngreso,
    fechaNacimiento: parcial.fechaNacimiento ?? '',
    origen: parcial.origen ?? 'comprada',
    etapa: parcial.etapa ?? 'postura',
    fechaInicioPostura: parcial.fechaInicioPostura ?? '',
    fechaBaja: parcial.fechaBaja ?? '',
    motivoBaja: parcial.motivoBaja ?? '',
    valorVenta: parcial.valorVenta ?? 0,
    notas: parcial.notas ?? '',
  }
}
