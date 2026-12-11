import { useState } from 'react'
import type { Calibres, Db, GradeId } from '../types'
import { useStore } from '../store'
import { entero, fechaCorta, nHuevos, pct, todayISO } from '../format'
import {
  GRADES,
  emptyCalibres,
  hensDelDia,
  huevosDelDia,
  posturaDelDia,
  sumCalibres,
} from '../logic'
import { Field, Notice } from '../ui'

interface Borrador {
  puso: Record<string, boolean>
  calibres: Calibres
  sucios: number
  fisurados: number
  rotos: number
  deformes: number
  consumo: number
  notas: string
  tocado: boolean
  existe: boolean
}

export function Recoleccion() {
  const { db, guardarRecoleccion, borrarRecoleccion } = useStore()
  const [fecha, setFecha] = useState(todayISO())
  const [form, setForm] = useState<Borrador>(() => borradorDe(db, todayISO()))
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [clasificar, setClasificar] = useState(false)

  const hens = hensDelDia(db.hens, fecha)
  const enPostura = hens.filter((h) => h.etapa === 'postura')
  const enPausa = hens.filter((h) => h.etapa !== 'postura')
  const marcas = Object.values(form.puso).filter(Boolean).length
  const buenos = sumCalibres(form.calibres)
  const defectos = form.fisurados + form.rotos + form.deformes
  const total = buenos + form.sucios + defectos
  const recientes = [...db.collections].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 8)

  function irFecha(next: string) {
    setFecha(next)
    setForm(borradorDe(db, next))
    setError('')
    setOk('')
    setClasificar(false)
  }

  function toggle(id: string) {
    setForm((f) => {
      const puso = { ...f.puso, [id]: !f.puso[id] }
      if (f.tocado) return { ...f, puso }
      const n = Object.values(puso).filter(Boolean).length
      return { ...f, puso, calibres: { ...emptyCalibres(), sin_pesar: n } }
    })
    setOk('')
  }

  function tocarCalibre(id: GradeId, valor: number) {
    setForm((f) => ({ ...f, tocado: true, calibres: { ...f.calibres, [id]: valor } }))
    setOk('')
  }

  return (
    <section className="page">
      <header className="page-head">
        <h1>Recolección</h1>
        <p className="lede">
          Marca quién puso, aparta sucios y rotos, y deja los buenos en bodega. La punta aguda del huevo va hacia abajo.
          Si está sucio, se limpia en seco: sin agua.
        </p>
      </header>

      <div className="toolbar">
        <Field label="Día">
          <input type="date" max={todayISO()} value={fecha} onChange={(e) => irFecha(e.target.value)} />
        </Field>
      </div>

      {recientes.length > 0 && (
        <div className="day-strip" aria-label="Días recientes">
          {recientes.map((c) => {
            const p = posturaDelDia(c, db.hens)
            return (
              <button
                key={c.fecha}
                type="button"
                className={c.fecha === fecha ? 'day-pill on' : 'day-pill'}
                onClick={() => irFecha(c.fecha)}
              >
                <b>{fechaCorta(c.fecha)}</b>
                <span>
                  {huevosDelDia(c)} · {pct(p.pct)}
                </span>
              </button>
            )
          })}
        </div>
      )}

      <Notice tone="warn">{error}</Notice>
      <Notice tone="ok">{ok}</Notice>

      {hens.length === 0 && (
        <div className="empty">
          <p>No hay gallinas en postura, cluecas, en muda o enfermas para este día. Las pollitas y el levante no entran aquí.</p>
        </div>
      )}

      {enPostura.length > 0 && (
        <section className="block">
          <h2>En postura</h2>
          <p className="muted">Estas sí entran al porcentaje del día. Toca la ficha si puso.</p>
          <div className="hen-board">
            {enPostura.map((h) => (
              <button
                key={h.id}
                type="button"
                className={form.puso[h.id] ? 'hen-toggle on' : 'hen-toggle'}
                aria-pressed={Boolean(form.puso[h.id])}
                onClick={() => toggle(h.id)}
              >
                <b>{h.numero}</b>
                <span>{h.nombre || (form.puso[h.id] ? 'Puso' : 'Sin marcar')}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {enPausa.length > 0 && (
        <section className="block">
          <h2>En pausa</h2>
          <p className="muted">Clueca, muda o enferma. Si alguna puso, márcala, pero no entra al porcentaje.</p>
          <div className="hen-board">
            {enPausa.map((h) => (
              <button
                key={h.id}
                type="button"
                className={form.puso[h.id] ? 'hen-toggle on' : 'hen-toggle'}
                aria-pressed={Boolean(form.puso[h.id])}
                onClick={() => toggle(h.id)}
              >
                <b>{h.numero}</b>
                <span>{h.etapa === 'clueca' ? 'Clueca' : h.etapa === 'muda' ? 'Muda' : 'Enferma'}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="card stack">
        <h2>Clasificación del día</h2>
        <p className={total === marcas || marcas === 0 ? 'muted' : 'alert alert-warn'}>
          {marcas} {marcas === 1 ? 'gallina marcada' : 'gallinas marcadas'} · {nHuevos(total)} anotados
          {total !== marcas && marcas > 0 ? '. No coinciden: puede pasar si alguna puso dos o si faltó una marca.' : '.'}
        </p>
        <div className="form-grid">
          <Field label="Buenos sin pesar" hint="Lo habitual si vendes semicriollo directo, sin balanza.">
            <input
              type="number"
              min={0}
              value={form.calibres.sin_pesar || ''}
              onChange={(e) => tocarCalibre('sin_pesar', entero(e.target.value))}
            />
          </Field>
          <Field label="Sucios" hint="Quedan como segunda hasta limpiarlos en seco.">
            <input
              type="number"
              min={0}
              value={form.sucios || ''}
              onChange={(e) => {
                setForm({ ...form, sucios: entero(e.target.value), tocado: true })
                setOk('')
              }}
            />
          </Field>
          <Field label="Fisurados">
            <input
              type="number"
              min={0}
              value={form.fisurados || ''}
              onChange={(e) => setForm({ ...form, fisurados: entero(e.target.value), tocado: true })}
            />
          </Field>
          <Field label="Rotos">
            <input
              type="number"
              min={0}
              value={form.rotos || ''}
              onChange={(e) => setForm({ ...form, rotos: entero(e.target.value), tocado: true })}
            />
          </Field>
          <Field label="Deformes">
            <input
              type="number"
              min={0}
              value={form.deformes || ''}
              onChange={(e) => setForm({ ...form, deformes: entero(e.target.value), tocado: true })}
            />
          </Field>
          <Field label="Se quedan en la casa" hint="Salen de los buenos y no van a la venta.">
            <input
              type="number"
              min={0}
              value={form.consumo || ''}
              onChange={(e) => setForm({ ...form, consumo: entero(e.target.value), tocado: true })}
            />
          </Field>
        </div>

        <button type="button" className="btn btn-ghost" onClick={() => setClasificar((v) => !v)}>
          {clasificar ? 'Ocultar peso NTC 1240' : 'Clasificar por peso'}
        </button>
        {clasificar && (
          <div className="form-grid">
            {GRADES.filter((g) => g.id !== 'sin_pesar').map((g) => (
              <Field key={g.id} label={g.label} hint={g.rango}>
                <input
                  type="number"
                  min={0}
                  value={form.calibres[g.id] || ''}
                  onChange={(e) => tocarCalibre(g.id, entero(e.target.value))}
                />
              </Field>
            ))}
          </div>
        )}
        <p className="muted">
          Si los pesas, pásalos de “sin pesar” al calibre que corresponda. Buenos que entran a bodega:{' '}
          {Math.max(0, buenos - form.consumo)}.
        </p>
        <Field label="Notas del día">
          <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
        </Field>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const errorSave = guardarRecoleccion({
                fecha,
                porGallina: hens.map((h) => ({
                  henId: h.id,
                  puso: Boolean(form.puso[h.id]),
                  cuenta: h.etapa === 'postura',
                })),
                calibres: form.calibres,
                sucios: form.sucios,
                fisurados: form.fisurados,
                rotos: form.rotos,
                deformes: form.deformes,
                consumo: form.consumo,
                notas: form.notas.trim(),
              })
              if (errorSave) {
                setError(errorSave)
                setOk('')
                return
              }
              setError('')
              setOk('Recolección guardada. Los buenos ya están en bodega.')
              setForm((f) => ({ ...f, existe: true, tocado: true }))
            }}
          >
            Guardar recolección
          </button>
          {form.existe && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                if (!window.confirm('¿Borrar la recolección de este día? El inventario se recalcula.')) return
                borrarRecoleccion(fecha)
                setForm(borradorVacio(hens.map((h) => h.id)))
                setOk('Día borrado.')
                setError('')
              }}
            >
              Borrar este día
            </button>
          )}
        </div>
      </section>
    </section>
  )
}

function borradorDe(db: Db, fecha: string): Borrador {
  const hens = hensDelDia(db.hens, fecha)
  const c = db.collections.find((x) => x.fecha === fecha)
  if (!c) return borradorVacio(hens.map((h) => h.id))
  return {
    puso: Object.fromEntries(hens.map((h) => [h.id, Boolean(c.porGallina.find((p) => p.henId === h.id)?.puso)])),
    calibres: { ...emptyCalibres(), ...c.calibres },
    sucios: c.sucios || 0,
    fisurados: c.fisurados || 0,
    rotos: c.rotos || 0,
    deformes: c.deformes || 0,
    consumo: c.consumo || 0,
    notas: c.notas || '',
    tocado: true,
    existe: true,
  }
}

function borradorVacio(ids: string[]): Borrador {
  return {
    puso: Object.fromEntries(ids.map((id) => [id, false])),
    calibres: emptyCalibres(),
    sucios: 0,
    fisurados: 0,
    rotos: 0,
    deformes: 0,
    consumo: 0,
    notas: '',
    tocado: false,
    existe: false,
  }
}
