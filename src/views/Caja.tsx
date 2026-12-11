import { useState } from 'react'
import { useStore } from '../store'
import { fechaCorta, mesLargo, money, plata, todayISO } from '../format'
import { etiquetaCategoria, resumenMes, ventasAvesMes } from '../logic'
import { Field, Notice } from '../ui'

export function Caja() {
  const { db, registrarOtro, borrarOtro } = useStore()
  const [mes, setMes] = useState(todayISO().slice(0, 7))
  const [fecha, setFecha] = useState(todayISO())
  const [tipo, setTipo] = useState<'gallinaza' | 'otro'>('gallinaza')
  const [detalle, setDetalle] = useState('')
  const [monto, setMonto] = useState(0)
  const [error, setError] = useState('')
  const caja = resumenMes(db, mes)
  const aves = ventasAvesMes(db, mes)
  const otros = db.otros.filter((o) => o.fecha.startsWith(mes))
  const ventas = db.sales.filter((s) => s.fecha.startsWith(mes))
  const gastos = db.expenses.filter((g) => g.fecha.startsWith(mes))
  const alimentoPct = caja.gastos > 0 ? Math.round((caja.gastoAlimento / caja.gastos) * 100) : 0

  return (
    <section className="page">
      <header className="page-head row-between">
        <div>
          <h1>Caja</h1>
          <p className="lede">Ingresos contra gastos. El fiado cuenta como venta y, aparte, como plata que todavía no entra.</p>
        </div>
        <Field label="Mes">
          <input type="month" value={mes} onChange={(e) => setMes(e.target.value)} />
        </Field>
      </header>

      <div className="stats">
        <article className="stat">
          <span>Ingresos</span>
          <strong>{money(caja.ingresos)}</strong>
          <small>Ventas, aves y otros</small>
        </article>
        <article className="stat">
          <span>Gastos</span>
          <strong>{money(caja.gastos)}</strong>
          <small>{caja.gastos > 0 ? `Alimento ${alimentoPct}%` : 'Sin gastos este mes'}</small>
        </article>
        <article className="stat">
          <span>Resultado</span>
          <strong className={caja.resultado < 0 ? 'num-neg' : ''}>{money(caja.resultado)}</strong>
          <small>Ingresos menos gastos</small>
        </article>
        <article className="stat">
          <span>Ya entró a caja</span>
          <strong className={caja.quedoCaja < 0 ? 'num-neg' : ''}>{money(caja.quedoCaja)}</strong>
          <small>
            {caja.porCobrarMes > 0 ? `${money(caja.porCobrarMes)} del mes sigue por cobrar` : 'Sin fiados pendientes del mes'}
          </small>
        </article>
      </div>

      <article className="card">
        <h2>El huevo de {mesLargo(mes).toLowerCase()}</h2>
        <ul className="plain-list">
          <li>
            <span>Huevos buenos producidos</span>
            <b>{caja.huevosBuenos}</b>
          </li>
          <li>
            <span>Huevos vendidos</span>
            <b>{caja.huevosVendidos}</b>
          </li>
          <li>
            <span>Se quedaron en la casa</span>
            <b>{caja.consumo}</b>
          </li>
          <li>
            <span>Gasto por huevo bueno</span>
            <b>{caja.costoPorHuevo == null ? '—' : money(caja.costoPorHuevo)}</b>
          </li>
        </ul>
        <p className="muted">
          El gasto por huevo reparte todo el mes entre los huevos buenos. Si compraste aves o arreglaste el galpón, sube.
          Míralo junto con el alimento, que suele ser el costo que se repite.
        </p>
      </article>

      <div className="split">
        <article className="card">
          <h2>Entradas</h2>
          {ventas.length + aves.length + otros.length === 0 && <p className="muted">Sin ingresos este mes.</p>}
          <ul className="plain-list">
            {ventas.map((s) => (
              <li key={s.id}>
                <span>
                  {fechaCorta(s.fecha)} · {s.cliente}
                  {s.pago === 'fiado' && !s.cobrado ? ' · por cobrar' : ''}
                </span>
                <b>{money(s.total)}</b>
              </li>
            ))}
            {aves.map((v) => (
              <li key={v.hen.id}>
                <span>
                  {fechaCorta(v.hen.fechaBaja)} · gallina {v.hen.numero}
                </span>
                <b>{money(v.monto)}</b>
              </li>
            ))}
            {otros.map((o) => (
              <li key={o.id}>
                <span>
                  {fechaCorta(o.fecha)} · {o.detalle}
                </span>
                <span className="row-actions">
                  <b>{money(o.monto)}</b>
                  <button type="button" className="btn btn-ghost" onClick={() => borrarOtro(o.id)}>
                    Borrar
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2>Salidas</h2>
          {gastos.length === 0 && <p className="muted">Sin gastos este mes.</p>}
          <ul className="plain-list">
            {gastos.map((g) => (
              <li key={g.id}>
                <span>
                  {fechaCorta(g.fecha)} · {etiquetaCategoria(g.categoria)} · {g.concepto}
                </span>
                <b>{money(g.monto)}</b>
              </li>
            ))}
          </ul>
        </article>
      </div>

      <article className="card stack">
        <h2>Otro ingreso</h2>
        <p className="muted">Gallinaza o lo que no sea venta de huevo. La venta de una gallina se anota en su ficha.</p>
        <Notice tone="warn">{error}</Notice>
        <div className="form-grid">
          <Field label="Fecha">
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Field>
          <Field label="Tipo">
            <select value={tipo} onChange={(e) => setTipo(e.target.value as 'gallinaza' | 'otro')}>
              <option value="gallinaza">Gallinaza</option>
              <option value="otro">Otro</option>
            </select>
          </Field>
          <Field label="Detalle">
            <input value={detalle} onChange={(e) => setDetalle(e.target.value)} />
          </Field>
          <Field label="Monto">
            <input type="number" min={0} step={100} value={monto || ''} onChange={(e) => setMonto(plata(e.target.value))} />
          </Field>
        </div>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const errorSave = registrarOtro({ fecha, tipo, detalle, monto })
              if (errorSave) {
                setError(errorSave)
                return
              }
              setError('')
              setDetalle('')
              setMonto(0)
              setMes(fecha.slice(0, 7))
            }}
          >
            Registrar ingreso
          </button>
        </div>
      </article>
    </section>
  )
}
