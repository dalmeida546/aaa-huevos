import { useMemo, useState } from 'react'
import type { GradeId, Pago, PresentacionId } from '../types'
import { useStore } from '../store'
import { entero, fechaCorta, money, nHuevos, plata, todayISO } from '../format'
import {
  GRADES,
  PRESENTACIONES,
  balanceCalibre,
  huevosPresentacion,
  precioSugerido,
  stockSegunda,
  totalVendible,
} from '../logic'
import { Field, Notice } from '../ui'

function pluralPresentacion(id: PresentacionId, cantidad: number): string {
  if (cantidad === 1) {
    if (id === 'unidad') return 'unidad'
    if (id === 'docena') return 'docena'
    if (id === 'media_cubeta') return 'media cubeta'
    return 'cubeta'
  }
  if (id === 'unidad') return 'unidades'
  if (id === 'docena') return 'docenas'
  if (id === 'media_cubeta') return 'medias cubetas'
  return 'cubetas'
}

export function Ventas() {
  const { db, registrarVenta, marcarCobrado, borrarVenta } = useStore()
  const hoy = todayISO()
  const bal = balanceCalibre(db)
  const stock = totalVendible(bal)
  const segunda = stockSegunda(db)
  const [fecha, setFecha] = useState(hoy)
  const [cliente, setCliente] = useState('')
  const [presentacion, setPresentacion] = useState<PresentacionId>('cubeta')
  const [cantidad, setCantidad] = useState(1)
  const [calidad, setCalidad] = useState<'vendible' | 'segunda'>('vendible')
  const [calibre, setCalibre] = useState<GradeId | 'mixto'>('mixto')
  const [precio, setPrecio] = useState(0)
  const [precioTocado, setPrecioTocado] = useState(false)
  const [pago, setPago] = useState<Pago>('efectivo')
  const [notas, setNotas] = useState('')
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')

  const sugerido = precioSugerido(db.finca, presentacion, calidad)
  const precioUsar = precioTocado ? precio : sugerido
  const huevos = huevosPresentacion(presentacion) * (cantidad || 0)
  const total = precioUsar * (cantidad || 0)
  const clientes = useMemo(
    () => [...new Set(db.sales.map((s) => s.cliente).filter(Boolean))],
    [db.sales],
  )
  const ventas = [...db.sales].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id.localeCompare(a.id))

  function cambiarPresentacion(id: PresentacionId) {
    setPresentacion(id)
    if (!precioTocado) setPrecio(precioSugerido(db.finca, id, calidad))
  }

  function cambiarCalidad(next: 'vendible' | 'segunda') {
    setCalidad(next)
    if (!precioTocado) setPrecio(precioSugerido(db.finca, presentacion, next))
  }

  return (
    <section className="page">
      <header className="page-head">
        <h1>Ventas</h1>
        <p className="lede">
          Unidad, docena de 12, media cubeta de 15 o cubeta de 30. Si no eliges calibre, sale primero el huevo más
          antiguo.
        </p>
      </header>

      <div className="stats">
        <article className="stat">
          <span>Listos para vender</span>
          <strong>{stock}</strong>
          <small>{segunda > 0 ? `${segunda} de segunda aparte` : 'Sin segunda en este momento'}</small>
        </article>
      </div>

      <article className="card stack">
        <h2>Nueva venta</h2>
        <Notice tone="warn">{error}</Notice>
        <Notice tone="ok">{ok}</Notice>
        <div className="form-grid">
          <Field label="Fecha">
            <input type="date" max={hoy} value={fecha} onChange={(e) => setFecha(e.target.value)} />
          </Field>
          <Field label="Cliente">
            <input
              list="clientes"
              value={cliente}
              placeholder="Mostrador"
              onChange={(e) => setCliente(e.target.value)}
            />
            <datalist id="clientes">
              {clientes.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Presentación">
            <select value={presentacion} onChange={(e) => cambiarPresentacion(e.target.value as PresentacionId)}>
              {PRESENTACIONES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label} · {p.huevos} {p.huevos === 1 ? 'huevo' : 'huevos'}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Cantidad" hint={`${nHuevos(huevos)} en total`}>
            <input type="number" min={1} value={cantidad || ''} onChange={(e) => setCantidad(entero(e.target.value))} />
          </Field>
          <Field label="Calidad">
            <select value={calidad} onChange={(e) => cambiarCalidad(e.target.value as 'vendible' | 'segunda')}>
              <option value="vendible">Vendible ({Math.max(0, stock)})</option>
              <option value="segunda">Segunda ({Math.max(0, segunda)})</option>
            </select>
          </Field>
          {calidad === 'vendible' && (
            <Field label="Calibre" hint="Mixto respeta el orden de bodega.">
              <select value={calibre} onChange={(e) => setCalibre(e.target.value as GradeId | 'mixto')}>
                <option value="mixto">El más antiguo</option>
                {GRADES.map((g) => (
                  <option key={g.id} value={g.id} disabled={bal[g.id] <= 0}>
                    {g.label} ({Math.max(0, bal[g.id])})
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Precio de cada una" hint={sugerido > 0 ? `Precio de la finca: ${money(sugerido)}` : 'Puedes fijar precios en Ajustes.'}>
            <input
              type="number"
              min={0}
              step={100}
              value={precioUsar || ''}
              onChange={(e) => {
                setPrecioTocado(true)
                setPrecio(plata(e.target.value))
              }}
            />
          </Field>
          <Field label="Pago">
            <select value={pago} onChange={(e) => setPago(e.target.value as Pago)}>
              <option value="efectivo">Efectivo</option>
              <option value="transferencia">Transferencia</option>
              <option value="fiado">Fiado</option>
            </select>
          </Field>
        </div>
        <p className="total-line">
          Total de esta venta: <strong>{money(total)}</strong>
        </p>
        <Field label="Nota">
          <input value={notas} onChange={(e) => setNotas(e.target.value)} />
        </Field>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const errorSave = registrarVenta({
                fecha,
                cliente,
                presentacion,
                cantidad,
                precioUnitario: precioUsar,
                calidad,
                calibre,
                pago,
                notas,
              })
              if (errorSave) {
                setError(errorSave)
                setOk('')
                return
              }
              setError('')
              setOk('Venta registrada. Ya salió de la bodega.')
              setNotas('')
              setCliente('')
              setCantidad(1)
            }}
          >
            Registrar venta
          </button>
        </div>
      </article>

      <article className="card">
        <h2>Ventas</h2>
        {ventas.length === 0 && <p className="muted">Todavía no hay ventas.</p>}
        {ventas.length > 0 && (
          <ul className="plain-list">
            {ventas.map((s) => (
              <li key={s.id}>
                <div>
                  <b>{fechaCorta(s.fecha)}</b> {s.cliente} · {s.cantidad} {pluralPresentacion(s.presentacion, s.cantidad)} ·{' '}
                  {nHuevos(s.huevos)} · {money(s.total)}
                  <span>
                    {s.calidad === 'segunda' ? 'Segunda' : 'Vendible'}
                    {s.pago === 'fiado' ? (s.cobrado ? ' · fiado cobrado' : ' · por cobrar') : ` · ${s.pago}`}
                  </span>
                </div>
                <div className="actions tight">
                  {s.pago === 'fiado' && (
                    <button type="button" className="btn btn-ghost" onClick={() => marcarCobrado(s.id, !s.cobrado)}>
                      {s.cobrado ? 'Marcar por cobrar' : 'Marcar cobrado'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      if (!window.confirm('¿Borrar esta venta? Los huevos vuelven a la bodega.')) return
                      borrarVenta(s.id)
                    }}
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  )
}
