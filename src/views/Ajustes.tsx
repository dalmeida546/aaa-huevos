import { useEffect, useRef, useState } from 'react'
import type { Finca, PresentacionId } from '../types'
import { useStore } from '../store'
import { money, plata, todayISO } from '../format'
import { PRESENTACIONES } from '../logic'
import { Field, Notice } from '../ui'

export function Ajustes() {
  const { db, actualizarFinca, importar, vaciar } = useStore()
  const [finca, setFinca] = useState<Finca>(db.finca)
  const [ok, setOk] = useState('')
  const [error, setError] = useState('')
  const archivo = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setFinca(db.finca)
  }, [db.finca])

  function ponerPrecio(clave: PresentacionId | 'segunda_unidad', valor: number) {
    setFinca({ ...finca, precios: { ...finca.precios, [clave]: valor } })
  }

  return (
    <section className="page">
      <header className="page-head">
        <h1>Ajustes</h1>
        <p className="lede">
          El cuaderno vive en este navegador. Si cambias de equipo o borras los datos del sitio, se pierde. Baja una copia
          cada tanto.
        </p>
      </header>

      <Notice tone="ok">{ok}</Notice>
      <Notice tone="warn">{error}</Notice>

      <article className="card stack">
        <h2>Finca y precios</h2>
        <Field label="Nombre del gallinero">
          <input value={finca.nombre} onChange={(e) => setFinca({ ...finca, nombre: e.target.value })} />
        </Field>
        <div className="form-grid">
          {PRESENTACIONES.map((p) => (
            <Field key={p.id} label={p.label} hint={`${p.huevos} ${p.huevos === 1 ? 'huevo' : 'huevos'}`}>
              <input
                type="number"
                min={0}
                step={100}
                value={finca.precios[p.id] || ''}
                onChange={(e) => ponerPrecio(p.id, plata(e.target.value))}
              />
            </Field>
          ))}
          <Field label="Segunda, por huevo" hint="Se multiplica por los huevos de la presentación.">
            <input
              type="number"
              min={0}
              step={50}
              value={finca.precios.segunda_unidad || ''}
              onChange={(e) => ponerPrecio('segunda_unidad', plata(e.target.value))}
            />
          </Field>
        </div>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              actualizarFinca(finca)
              setOk('Precios guardados.')
              setError('')
            }}
          >
            Guardar ajustes
          </button>
        </div>
        {finca.precios.cubeta > 0 && (
          <p className="muted">Una cubeta quedaría en {money(finca.precios.cubeta)}.</p>
        )}
      </article>

      <article className="card stack">
        <h2>Copia de seguridad</h2>
        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `aaa-huevos-${todayISO()}.json`
              a.click()
              URL.revokeObjectURL(url)
            }}
          >
            Descargar copia
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => archivo.current?.click()}>
            Restaurar copia
          </button>
          <input
            ref={archivo}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={async (e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                const raw = JSON.parse(await file.text()) as unknown
                const errorSave = importar(raw)
                if (errorSave) {
                  setError(errorSave)
                  setOk('')
                  return
                }
                setError('')
                setOk('Copia restaurada.')
              } catch {
                setError('No pude leer ese archivo.')
                setOk('')
              }
            }}
          />
        </div>
      </article>

      <article className="card stack">
        <h2>Borrar todo</h2>
        <p className="muted">Quita gallinas, recolecciones, inventario, ventas, gastos y precios de este navegador.</p>
        <div className="actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              if (!window.confirm('¿Borrar todo el cuaderno de este navegador?')) return
              vaciar()
              setFinca({
                nombre: 'Mi gallinero',
                precios: { unidad: 0, docena: 0, media_cubeta: 0, cubeta: 0, segunda_unidad: 0 },
              })
              setOk('Listo. El cuaderno quedó vacío.')
              setError('')
            }}
          >
            Borrar los datos
          </button>
        </div>
      </article>
    </section>
  )
}
