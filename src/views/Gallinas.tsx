import { useMemo, useState } from 'react'
import type { Etapa, Hen } from '../types'
import { useStore, nuevaGallina } from '../store'
import { nHuevos, pct, plata, todayISO } from '../format'
import { ETAPAS, cmpNumero, estaActiva, henStats, siguienteNumero, semanas } from '../logic'
import { Field, Modal, Notice, TagEtapa } from '../ui'

type Filtro = 'activas' | 'postura' | 'cria' | 'pausa' | 'salida'

export function Gallinas() {
  const { db, guardarGallina, eliminarGallina } = useStore()
  const hoy = todayISO()
  const [filtro, setFiltro] = useState<Filtro>('activas')
  const [busca, setBusca] = useState('')
  const [edit, setEdit] = useState<Hen | null>(null)

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase()
    return [...db.hens]
      .filter((h) => coincide(h, filtro))
      .filter((h) => !q || h.numero.toLowerCase().includes(q) || h.nombre.toLowerCase().includes(q))
      .sort((a, b) => cmpNumero(a.numero, b.numero))
  }, [db.hens, filtro, busca])

  function abrirNueva() {
    const numero = siguienteNumero(db.hens)
    setEdit(
      nuevaGallina({
        numero,
        fechaIngreso: hoy,
        etapa: 'postura',
        fechaInicioPostura: hoy,
      }),
    )
  }

  return (
    <section className="page">
      <header className="page-head row-between">
        <div>
          <h1>Gallinas</h1>
          <p className="lede">Cada una lleva su número. Ese número es el que sigue la postura, la pausa y la salida.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={abrirNueva}>
          Nueva gallina
        </button>
      </header>

      <div className="toolbar">
        <div className="filters" role="tablist" aria-label="Filtrar plantel">
          {(
            [
              ['activas', 'Activas'],
              ['postura', 'Postura'],
              ['cria', 'Cría'],
              ['pausa', 'Pausa'],
              ['salida', 'Salidas'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={filtro === id ? 'chip on' : 'chip'}
              aria-pressed={filtro === id}
              onClick={() => setFiltro(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          className="search"
          value={busca}
          placeholder="Buscar número o nombre"
          aria-label="Buscar gallina"
          onChange={(e) => setBusca(e.target.value)}
        />
      </div>

      {lista.length === 0 && (
        <div className="empty">
          <p>{db.hens.length === 0 ? 'Todavía no hay gallinas numeradas.' : 'Ninguna gallina coincide con ese filtro.'}</p>
          {db.hens.length === 0 && (
            <button type="button" className="btn btn-primary" onClick={abrirNueva}>
              Numerar la primera
            </button>
          )}
        </div>
      )}

      <div className="hen-grid">
        {lista.map((h) => {
          const stats = henStats(db, h)
          const vida = semanas(h.fechaNacimiento, hoy)
          return (
            <button key={h.id} type="button" className="hen-card" onClick={() => setEdit(h)}>
              <div className="hen-card-top">
                <span className="hen-num">{h.numero}</span>
                <TagEtapa etapa={h.etapa} />
              </div>
              <strong>{h.nombre || 'Sin nombre'}</strong>
              <small>
                {stats.dias === 0
                  ? 'Sin días de postura registrados'
                  : `${nHuevos(stats.puso)} en ${stats.dias} ${stats.dias === 1 ? 'día' : 'días'} · ${pct(stats.pct)}`}
              </small>
              {vida != null && <small>{vida} semanas de vida</small>}
              {stats.racha >= 3 && estaActiva(h) && <small className="racha">{stats.racha} días seguidos poniendo</small>}
            </button>
          )
        })}
      </div>

      {edit && (
        <Ficha
          inicial={edit}
          esNueva={!db.hens.some((h) => h.id === edit.id)}
          onClose={() => setEdit(null)}
          onSave={(hen) => {
            const error = guardarGallina(hen)
            if (error) return error
            setEdit(null)
            return null
          }}
          onDelete={() => {
            if (!window.confirm(`¿Borrar la ficha de la gallina ${edit.numero}? Las marcas de los días anteriores también se quitan.`)) {
              return
            }
            eliminarGallina(edit.id)
            setEdit(null)
          }}
        />
      )}
    </section>
  )
}

function coincide(h: Hen, filtro: Filtro): boolean {
  if (filtro === 'activas') return estaActiva(h)
  if (filtro === 'postura') return h.etapa === 'postura'
  if (filtro === 'cria') return h.etapa === 'pollita' || h.etapa === 'levante'
  if (filtro === 'pausa') return h.etapa === 'clueca' || h.etapa === 'muda' || h.etapa === 'enferma'
  return !estaActiva(h)
}

function Ficha({
  inicial,
  esNueva,
  onClose,
  onSave,
  onDelete,
}: {
  inicial: Hen
  esNueva: boolean
  onClose: () => void
  onSave: (hen: Hen) => string | null
  onDelete: () => void
}) {
  const [form, setForm] = useState<Hen>(inicial)
  const [error, setError] = useState('')
  const hoy = todayISO()
  const etapa = ETAPAS.find((e) => e.id === form.etapa)
  const salida = form.etapa === 'vendida' || form.etapa === 'muerta' || form.etapa === 'descartada'
  const vida = semanas(form.fechaNacimiento, hoy)
  const enPostura = semanas(form.fechaInicioPostura, form.fechaBaja || hoy)

  function cambiarEtapa(etapaId: Etapa) {
    const sale = etapaId === 'vendida' || etapaId === 'muerta' || etapaId === 'descartada'
    setForm((f) => ({
      ...f,
      etapa: etapaId,
      fechaInicioPostura: etapaId === 'postura' && !f.fechaInicioPostura ? hoy : f.fechaInicioPostura,
      fechaBaja: sale ? f.fechaBaja || hoy : '',
      valorVenta: etapaId === 'vendida' ? f.valorVenta : 0,
    }))
  }

  return (
    <Modal title={esNueva ? 'Nueva gallina' : `Gallina ${form.numero}`} onClose={onClose}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const errorSave = onSave(form)
          setError(errorSave ?? '')
        }}
      >
        <Notice tone="warn">{error}</Notice>
        <div className="form-grid">
          <Field label="Número">
            <input
              value={form.numero}
              required
              onChange={(e) => setForm({ ...form, numero: e.target.value })}
            />
          </Field>
          <Field label="Nombre" hint="Opcional. El control va por el número.">
            <input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </Field>
          <Field label="Llegó el">
            <input
              type="date"
              value={form.fechaIngreso}
              required
              onChange={(e) => setForm({ ...form, fechaIngreso: e.target.value })}
            />
          </Field>
          <Field label="Nació el" hint={vida != null ? `${vida} semanas de vida` : 'Si la conoces, calculamos la edad.'}>
            <input
              type="date"
              value={form.fechaNacimiento}
              onChange={(e) => setForm({ ...form, fechaNacimiento: e.target.value })}
            />
          </Field>
          <Field label="Origen">
            <select
              value={form.origen}
              onChange={(e) => setForm({ ...form, origen: e.target.value as Hen['origen'] })}
            >
              <option value="comprada">Comprada</option>
              <option value="nacida">Nacida en la finca</option>
            </select>
          </Field>
          <Field label="Etapa" hint={etapa?.hint}>
            <select value={form.etapa} onChange={(e) => cambiarEtapa(e.target.value as Etapa)}>
              {ETAPAS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </Field>
          {(form.etapa === 'postura' || form.etapa === 'clueca' || form.etapa === 'muda' || salida) && (
            <Field
              label="Empezó a poner"
              hint={
                enPostura != null && enPostura > 0
                  ? `${enPostura} ${enPostura === 1 ? 'semana' : 'semanas'} desde el inicio`
                  : 'En semicriollo suele ser después de la semana 20.'
              }
            >
              <input
                type="date"
                value={form.fechaInicioPostura}
                onChange={(e) => setForm({ ...form, fechaInicioPostura: e.target.value })}
              />
            </Field>
          )}
          {salida && (
            <Field label="Salió el" hint="Si hoy puso, anota la recolección antes de darla de baja.">
              <input
                type="date"
                value={form.fechaBaja}
                onChange={(e) => setForm({ ...form, fechaBaja: e.target.value })}
              />
            </Field>
          )}
          {form.etapa === 'vendida' && (
            <Field label="Valor de la venta" hint="Entra a la caja del mes en que salió.">
              <input
                type="number"
                min={0}
                step={100}
                value={form.valorVenta || ''}
                onChange={(e) => setForm({ ...form, valorVenta: plata(e.target.value) })}
              />
            </Field>
          )}
        </div>
        <Field label="Notas">
          <textarea value={form.notas} onChange={(e) => setForm({ ...form, notas: e.target.value })} />
        </Field>
        {salida && (
          <Field label="Motivo de salida">
            <input value={form.motivoBaja} onChange={(e) => setForm({ ...form, motivoBaja: e.target.value })} />
          </Field>
        )}
        <div className="actions">
          <button type="submit" className="btn btn-primary">
            Guardar gallina
          </button>
          {!esNueva && (
            <button type="button" className="btn btn-danger" onClick={onDelete}>
              Borrar ficha
            </button>
          )}
        </div>
      </form>
    </Modal>
  )
}
