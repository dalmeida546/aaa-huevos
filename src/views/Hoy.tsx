import type { Vista } from '../types'
import { useStore } from '../store'
import { fechaCorta, mesLargo, money, nHuevos, pct, todayISO } from '../format'
import {
  balanceCalibre,
  buenosDelDia,
  estaActiva,
  etiquetaCalibre,
  huevoMasViejo,
  huevosDelDia,
  lecturaPostura,
  posturaDelDia,
  porCobrarTotal,
  rankingMes,
  resumenMes,
  stockSegunda,
  textoExistencia,
  totalVendible,
} from '../logic'
import type { Collection, Hen } from '../types'

export function Hoy({ ir }: { ir: (vista: Vista) => void }) {
  const { db } = useStore()
  const hoy = todayISO()
  const mes = hoy.slice(0, 7)

  if (db.hens.length === 0) {
    return (
      <section className="page">
        <header className="page-head">
          <h1>El huevo, de la gallina a la caja</h1>
          <p className="lede">
            Un cuaderno para el semicriollo: cada ave con su número, los huevos del día, lo que hay en bodega y lo que
            entra y sale de plata.
          </p>
        </header>
        <ol className="welcome-steps">
          <li>
            <strong>Plantel.</strong> Numeramos cada gallina y anotamos si está en levante, en postura o en pausa.
          </li>
          <li>
            <strong>Recolección.</strong> Cada día marcamos quién puso y separamos buenos, sucios y rotos.
          </li>
          <li>
            <strong>Bodega y venta.</strong> Lo bueno se vende por unidad, docena o cubeta. Lo más antiguo sale primero.
          </li>
          <li>
            <strong>Caja.</strong> Alimento, empaque y ventas dejan el costo de cada huevo y lo que quedó del mes.
          </li>
        </ol>
        <div className="actions">
          <button type="button" className="btn btn-primary" onClick={() => ir('gallinas')}>
            Numerar la primera gallina
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => ir('proceso')}>
            Ver el proceso completo
          </button>
        </div>
      </section>
    )
  }

  const col = db.collections.find((c) => c.fecha === hoy)
  const postura = col ? posturaDelDia(col, db.hens) : null
  const lectura = lecturaPostura(postura?.pct ?? null)
  const enPostura = db.hens.filter((h) => h.etapa === 'postura')
  const activas = db.hens.filter(estaActiva)
  const bal = balanceCalibre(db)
  const stock = totalVendible(bal)
  const viejo = huevoMasViejo(db, hoy)
  const caja = resumenMes(db, mes)
  const fiado = porCobrarTotal(db)
  const segunda = stockSegunda(db)
  const ranking = rankingMes(db, mes).slice(0, 5)
  const faltan = col ? sinPoner(col, db.hens) : []

  const alertas: string[] = []
  if (enPostura.length > 0 && !col) alertas.push('Falta la recolección de hoy.')
  if (viejo && viejo.dias >= 28) {
    alertas.push(`Hay ${nHuevos(viejo.cantidad)} del ${fechaCorta(viejo.fecha)}: ya pasó el mes a temperatura ambiente.`)
  } else if (viejo && viejo.dias >= 21) {
    alertas.push(
      `Hay ${nHuevos(viejo.cantidad)} del ${fechaCorta(viejo.fecha)}, con ${viejo.dias} días. Conviene venderlos o pasarlos a frío.`,
    )
  }
  if (stock < 0 || segunda < 0) alertas.push('El inventario quedó por debajo de cero. Revisa ventas o la recolección.')
  if (fiado > 0) alertas.push(`${money(fiado)} en fiados todavía por cobrar.`)

  return (
    <section className="page">
      <header className="page-head">
        <h1>Hoy en el gallinero</h1>
        <p className="lede">
          {enPostura.length} {enPostura.length === 1 ? 'gallina en postura' : 'gallinas en postura'} de {activas.length}{' '}
          activas.
        </p>
      </header>

      <div className="stats">
        <button type="button" className="stat" onClick={() => ir('gallinas')}>
          <span>En postura</span>
          <strong>{enPostura.length}</strong>
          <small>{activas.length} en el plantel</small>
        </button>
        <button type="button" className="stat" onClick={() => ir('recoleccion')}>
          <span>Huevos de hoy</span>
          <strong>{col ? huevosDelDia(col) : '—'}</strong>
          <small>
            {col
              ? `${buenosDelDia(col)} ${buenosDelDia(col) === 1 ? 'bueno' : 'buenos'} · ${pct(postura?.pct ?? null)} postura`
              : 'Falta anotar la recolección'}
          </small>
        </button>
        <button type="button" className="stat" onClick={() => ir('inventario')}>
          <span>En bodega</span>
          <strong>{stock}</strong>
          <small>{textoExistencia(stock)}</small>
        </button>
        <button type="button" className="stat" onClick={() => ir('caja')}>
          <span>{mesLargo(mes)}</span>
          <strong className={caja.resultado < 0 ? 'num-neg' : ''}>{money(caja.resultado)}</strong>
          <small>Ventas y otros ingresos, menos gastos</small>
        </button>
      </div>

      {alertas.length > 0 && (
        <ul className="alert-list">
          {alertas.map((texto) => (
            <li key={texto}>{texto}</li>
          ))}
        </ul>
      )}

      {col && (
        <p className={`lectura lectura-${lectura.tono}`}>
          Postura de hoy: {pct(postura?.pct ?? null)}. {lectura.texto}
        </p>
      )}

      <ol className="pipeline">
        <Paso n="1" titulo="Plantel" detalle={`${activas.length} activas`} onClick={() => ir('gallinas')} />
        <Paso
          n="2"
          titulo="Recolección"
          detalle={col ? nHuevos(huevosDelDia(col)) : 'Pendiente'}
          onClick={() => ir('recoleccion')}
        />
        <Paso
          n="3"
          titulo="Clasificación"
          detalle={col ? `${buenosDelDia(col)} ${buenosDelDia(col) === 1 ? 'bueno' : 'buenos'}` : 'Sin día'}
          onClick={() => ir('recoleccion')}
        />
        <Paso n="4" titulo="Bodega" detalle={textoExistencia(stock)} onClick={() => ir('inventario')} />
        <Paso
          n="5"
          titulo="Venta"
          detalle={caja.huevosVendidos > 0 ? `${caja.huevosVendidos} este mes` : 'Sin ventas del mes'}
          onClick={() => ir('ventas')}
        />
        <Paso n="6" titulo="Caja" detalle={money(caja.quedoCaja)} onClick={() => ir('caja')} />
      </ol>

      <div className="split">
        <article className="card">
          <h2>Sin postura hoy</h2>
          {!col && <p className="muted">Cuando guardes la recolección, aquí ves quién no puso.</p>}
          {col && faltan.length === 0 && <p className="muted">Todas las que están en postura quedaron marcadas.</p>}
          {col && faltan.length > 0 && (
            <ul className="plain-list">
              {faltan.map((h) => (
                <li key={h.id}>
                  <b>{h.numero}</b> {h.nombre}
                </li>
              ))}
            </ul>
          )}
        </article>
        <article className="card">
          <h2>Las que más ponen este mes</h2>
          {ranking.length === 0 && <p className="muted">Aún no hay días marcados gallina por gallina.</p>}
          {ranking.length > 0 && (
            <ul className="plain-list">
              {ranking.map((r) => (
                <li key={r.hen.id}>
                  <b>{r.hen.numero}</b> {r.hen.nombre}
                  <span>
                    {nHuevos(r.puso)} · {pct(r.pct)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      {segunda > 0 && (
        <p className="muted">
          Hay {segunda} huevos sucios aparte. Se limpian en seco y pasan a vendibles desde Inventario. Calibres con
          existencia: {GRADE_RESUMEN(bal)}.
        </p>
      )}
    </section>
  )
}

function GRADE_RESUMEN(bal: ReturnType<typeof balanceCalibre>): string {
  const partes = (Object.keys(bal) as (keyof typeof bal)[])
    .filter((id) => bal[id] > 0)
    .map((id) => `${etiquetaCalibre(id)} ${bal[id]}`)
  return partes.length ? partes.join(', ') : 'ninguno'
}

function sinPoner(col: Collection, hens: Hen[]): Hen[] {
  return hens
    .filter((h) => {
      const row = col.porGallina.find((p) => p.henId === h.id)
      if (!row) return h.etapa === 'postura'
      const cuenta = row.cuenta ?? h.etapa === 'postura'
      return cuenta && !row.puso
    })
    .sort((a, b) => a.numero.localeCompare(b.numero, 'es', { numeric: true }))
}

function Paso({ n, titulo, detalle, onClick }: { n: string; titulo: string; detalle: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick}>
        <span>{n}</span>
        <strong>{titulo}</strong>
        <small>{detalle}</small>
      </button>
    </li>
  )
}
