import { useState } from 'react'
import type { CategoriaGasto } from '../types'
import { useStore } from '../store'
import { fechaCorta, mesLargo, money, plata, todayISO } from '../format'
import { CATEGORIAS, etiquetaCategoria, resumenMes } from '../logic'
import { Field, Notice } from '../ui'

export function Gastos() {
  const { db, registrarGasto, borrarGasto } = useStore()
  const hoy = todayISO()
  const mes = hoy.slice(0, 7)
  const caja = resumenMes(db, mes)
  const [fecha, setFecha] = useState(hoy)
  const [categoria, setCategoria] = useState<CategoriaGasto>('alimento')
  const [concepto, setConcepto] = useState('')
  const [monto, setMonto] = useState(0)
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const hint = CATEGORIAS.find((c) => c.id === categoria)?.hint
  const gastos = [...db.expenses].sort((a, b) => b.fecha.localeCompare(a.fecha))
  const delMes = CATEGORIAS.map((c) => ({
    ...c,
    total: db.expenses
      .filter((g) => g.fecha.startsWith(mes) && g.categoria === c.id)
      .reduce((acc, g) => acc + g.monto, 0),
  })).filter((c) => c.total > 0)

  return (
    <section className="page">
      <header className="page-head">
        <h1>Gastos</h1>
        <p className="lede">
          Anota lo que sale: alimento, salud, cubetas, transporte. En {mesLargo(mes).toLowerCase()} van {money(caja.gastos)}
          {caja.gastos > 0 ? ` y el alimento es ${Math.round((caja.gastoAlimento / caja.gastos) * 100)}%` : ''}.
        </p>
      </header>

      <article className="card stack">
        <h2>Nuevo gasto</h2>
        <Notice tone="warn">{error}</Notice>
        <Notice tone="ok">{ok}</Notice>
        <div className="form-grid">
          <Field label="Fecha">
            <input type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Field>
          <Field label="Categoría" hint={hint}>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value as CategoriaGasto)}>
              {CATEGORIAS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Concepto" hint="Por ejemplo: concentrado de postura, 40 kg.">
            <input value={concepto} onChange={(e) => setConcepto(e.target.value)} />
          </Field>
          <Field label="Monto">
            <input type="number" min={0} step={100} value={monto || ''} onChange={(e) => setMonto(plata(e.target.value))} />
          </Field>
        </div>
        <Field label="Nota">
          <input value={notas} onChange={(e) => setNotas(e.target.value)} />
        </Field>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const errorSave = registrarGasto({ fecha, categoria, concepto, monto, notas })
              if (errorSave) {
                setError(errorSave)
                setOk('')
                return
              }
              setError('')
              setOk('Gasto guardado.')
              setConcepto('')
              setMonto(0)
              setNotas('')
            }}
          >
            Registrar gasto
          </button>
        </div>
      </article>

      {delMes.length > 0 && (
        <div className="grade-row">
          {delMes.map((c) => (
            <div key={c.id} className="grade on">
              <b>{c.label}</b>
              <strong>{money(c.total)}</strong>
            </div>
          ))}
        </div>
      )}

      <article className="card">
        <h2>Todos los gastos</h2>
        {gastos.length === 0 && <p className="muted">Todavía no hay gastos.</p>}
        <ul className="plain-list">
          {gastos.map((g) => (
            <li key={g.id}>
              <div>
                <b>{fechaCorta(g.fecha)}</b> {etiquetaCategoria(g.categoria)} · {g.concepto} · {money(g.monto)}
                {g.notas ? <span>{g.notas}</span> : null}
              </div>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  if (!window.confirm('¿Borrar este gasto?')) return
                  borrarGasto(g.id)
                }}
              >
                Borrar
              </button>
            </li>
          ))}
        </ul>
      </article>
    </section>
  )
}
