import { useState } from 'react'
import type { GradeId, MotivoAjuste } from '../types'
import { useStore } from '../store'
import { diasEntre, entero, fechaCorta, todayISO } from '../format'
import {
  GRADES,
  MOTIVOS,
  balanceCalibre,
  etiquetaCalibre,
  huevoMasViejo,
  lotesVendibles,
  motivoEtiqueta,
  stockSegunda,
  textoExistencia,
  totalVendible,
} from '../logic'
import { Field, Notice } from '../ui'

export function Inventario() {
  const { db, registrarAjuste, borrarAjuste } = useStore()
  const hoy = todayISO()
  const bal = balanceCalibre(db)
  const stock = totalVendible(bal)
  const segunda = stockSegunda(db)
  const viejo = huevoMasViejo(db, hoy)
  const lotes = lotesVendibles(db)
  const porFecha = agrupar(lotes, hoy)
  const [fecha, setFecha] = useState(hoy)
  const [motivo, setMotivo] = useState<MotivoAjuste>('merma')
  const [cantidad, setCantidad] = useState(1)
  const [origen, setOrigen] = useState<GradeId | 'segunda'>('sin_pesar')
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const ajustes = [...db.ajustes].sort((a, b) => b.fecha.localeCompare(a.fecha))

  return (
    <section className="page">
      <header className="page-head">
        <h1>Inventario</h1>
        <p className="lede">
          Lo que hay en bodega sale en orden: primero el huevo más antiguo. A temperatura ambiente conviene moverlo
          antes de la cuarta semana.
        </p>
      </header>

      <div className="stats">
        <article className="stat">
          <span>Vendibles</span>
          <strong>{stock}</strong>
          <small>{textoExistencia(stock)}</small>
        </article>
        <article className="stat">
          <span>Segunda</span>
          <strong>{segunda}</strong>
          <small>Sucios, hasta limpiarlos en seco</small>
        </article>
        <article className="stat">
          <span>Más antiguo</span>
          <strong>{viejo ? `${viejo.dias} d` : '—'}</strong>
          <small>{viejo ? `${viejo.cantidad} del ${fechaCorta(viejo.fecha)}` : 'La bodega está vacía'}</small>
        </article>
      </div>

      {viejo && viejo.dias >= 21 && (
        <p className="alert alert-warn">
          {viejo.dias >= 28
            ? 'Ese lote ya cumplió cuatro semanas fuera del frío.'
            : 'Ese lote va en la tercera semana. Véndelo pronto o refrigéralo.'}
        </p>
      )}

      <div className="grade-row">
        {GRADES.map((g) => (
          <div key={g.id} className={bal[g.id] > 0 ? 'grade on' : 'grade'}>
            <b>{g.label}</b>
            <strong>{bal[g.id]}</strong>
            <small>{g.rango}</small>
          </div>
        ))}
      </div>

      <article className="card">
        <h2>Lotes en bodega</h2>
        {porFecha.length === 0 && <p className="muted">Todavía no hay huevos vendibles.</p>}
        {porFecha.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Día</th>
                <th>Edad</th>
                <th>Huevos</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody>
              {porFecha.map((row) => (
                <tr key={row.fecha}>
                  <td>{fechaCorta(row.fecha)}</td>
                  <td>{row.dias === 0 ? 'Hoy' : `${row.dias} días`}</td>
                  <td>{row.total}</td>
                  <td>{row.partes.join(' · ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>

      <article className="card stack">
        <h2>Salida o limpieza</h2>
        <p className="muted">
          Merma, regalo y compost bajan el inventario. La limpieza en seco pasa sucios a “sin pesar”, listos para vender.
        </p>
        <Notice tone="warn">{error}</Notice>
        <Notice tone="ok">{ok}</Notice>
        <div className="form-grid">
          <Field label="Fecha">
            <input type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Field>
          <Field label="Qué pasó">
            <select value={motivo} onChange={(e) => setMotivo(e.target.value as MotivoAjuste)}>
              {MOTIVOS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Huevos">
            <input type="number" min={1} value={cantidad || ''} onChange={(e) => setCantidad(entero(e.target.value))} />
          </Field>
          {motivo !== 'limpieza' && (
            <Field label="De dónde salen">
              <select value={origen} onChange={(e) => setOrigen(e.target.value as GradeId | 'segunda')}>
                <option value="segunda">Segunda ({Math.max(0, segunda)})</option>
                {GRADES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label} ({Math.max(0, bal[g.id])})
                  </option>
                ))}
              </select>
            </Field>
          )}
        </div>
        <Field label="Nota">
          <input value={notas} onChange={(e) => setNotas(e.target.value)} />
        </Field>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const errorSave = registrarAjuste({ fecha, motivo, cantidad, origen, notas })
              if (errorSave) {
                setError(errorSave)
                setOk('')
                return
              }
              setError('')
              setOk(motivo === 'limpieza' ? 'Quedaron como vendibles.' : 'Salida registrada.')
              setNotas('')
              setCantidad(1)
            }}
          >
            {motivo === 'limpieza' ? 'Pasar a vendibles' : 'Registrar salida'}
          </button>
        </div>
      </article>

      {ajustes.length > 0 && (
        <article className="card">
          <h2>Movimientos</h2>
          <ul className="plain-list">
            {ajustes.map((a) => (
              <li key={a.id}>
                <div>
                  <b>{fechaCorta(a.fecha)}</b> {motivoEtiqueta(a.motivo)} · {a.cantidad}{' '}
                  {a.motivo === 'limpieza' ? 'sucios' : a.origen === 'segunda' ? 'de segunda' : etiquetaCalibre(a.origen)}
                  {a.notas ? ` · ${a.notas}` : ''}
                </div>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    if (!window.confirm('¿Deshacer este movimiento?')) return
                    borrarAjuste(a.id)
                  }}
                >
                  Deshacer
                </button>
              </li>
            ))}
          </ul>
        </article>
      )}
    </section>
  )
}

function agrupar(lotes: { fecha: string; calibre: GradeId; cantidad: number }[], hoy: string) {
  const map = new Map<string, { fecha: string; total: number; partes: string[]; dias: number }>()
  for (const lote of lotes) {
    const row = map.get(lote.fecha) ?? {
      fecha: lote.fecha,
      total: 0,
      partes: [],
      dias: diasEntre(lote.fecha, hoy),
    }
    row.total += lote.cantidad
    row.partes.push(`${etiquetaCalibre(lote.calibre)} ${lote.cantidad}`)
    map.set(lote.fecha, row)
  }
  return [...map.values()].sort((a, b) => a.fecha.localeCompare(b.fecha))
}
