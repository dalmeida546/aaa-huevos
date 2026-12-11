import { useEffect, useState } from 'react'
import type { Vista } from './types'
import { StoreProvider, useStore } from './store'
import { fechaLarga, todayISO } from './format'
import { Hoy } from './views/Hoy'
import { Gallinas } from './views/Gallinas'
import { Recoleccion } from './views/Recoleccion'
import { Inventario } from './views/Inventario'
import { Ventas } from './views/Ventas'
import { Gastos } from './views/Gastos'
import { Caja } from './views/Caja'
import { Proceso } from './views/Proceso'
import { Ajustes } from './views/Ajustes'

const NAV: { id: Vista; label: string }[] = [
  { id: 'hoy', label: 'Hoy' },
  { id: 'gallinas', label: 'Gallinas' },
  { id: 'recoleccion', label: 'Recolección' },
  { id: 'inventario', label: 'Inventario' },
  { id: 'ventas', label: 'Ventas' },
  { id: 'gastos', label: 'Gastos' },
  { id: 'caja', label: 'Caja' },
  { id: 'proceso', label: 'El proceso' },
]

const MAS: { id: Vista; label: string }[] = [
  { id: 'inventario', label: 'Inventario' },
  { id: 'gastos', label: 'Gastos' },
  { id: 'caja', label: 'Caja' },
  { id: 'proceso', label: 'El proceso' },
  { id: 'ajustes', label: 'Ajustes' },
]

export function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}

function Shell() {
  const { db } = useStore()
  const [vista, setVista] = useState<Vista>('hoy')
  const [mas, setMas] = useState(false)
  const hoy = todayISO()

  useEffect(() => {
    document.title = `${db.finca.nombre} · AAA Huevos`
  }, [db.finca.nombre])

  function ir(id: Vista) {
    setVista(id)
    setMas(false)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true" />
          <div>
            <strong>AAA Huevos</strong>
            <em>Semicriollo</em>
          </div>
        </div>
        <nav className="side-nav" aria-label="Secciones">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={vista === item.id ? 'nav-btn active' : 'nav-btn'}
              aria-current={vista === item.id ? 'page' : undefined}
              onClick={() => ir(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <button
            type="button"
            className={vista === 'ajustes' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => ir('ajustes')}
          >
            Ajustes
          </button>
          <p>Los datos quedan en este navegador. En Ajustes puedes bajar una copia.</p>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <p className="eyebrow">{fechaLarga(hoy)}</p>
          <strong>{db.finca.nombre}</strong>
        </header>
        <main className="content">
          {vista === 'hoy' && <Hoy ir={ir} />}
          {vista === 'gallinas' && <Gallinas />}
          {vista === 'recoleccion' && <Recoleccion />}
          {vista === 'inventario' && <Inventario />}
          {vista === 'ventas' && <Ventas />}
          {vista === 'gastos' && <Gastos />}
          {vista === 'caja' && <Caja />}
          {vista === 'proceso' && <Proceso ir={ir} />}
          {vista === 'ajustes' && <Ajustes />}
        </main>
      </div>

      <nav className="tabbar" aria-label="Secciones">
        <Tab id="hoy" label="Hoy" vista={vista} ir={ir} />
        <Tab id="gallinas" label="Aves" vista={vista} ir={ir} />
        <Tab id="recoleccion" label="Huevos" vista={vista} ir={ir} />
        <Tab id="ventas" label="Ventas" vista={vista} ir={ir} />
        <button
          type="button"
          className={mas || MAS.some((item) => item.id === vista) ? 'tab active' : 'tab'}
          aria-expanded={mas}
          onClick={() => setMas((v) => !v)}
        >
          Más
        </button>
      </nav>
      {mas && (
        <div className="more-sheet">
          {MAS.map((item) => (
            <button key={item.id} type="button" className="nav-btn" onClick={() => ir(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Tab({ id, label, vista, ir }: { id: Vista; label: string; vista: Vista; ir: (id: Vista) => void }) {
  return (
    <button type="button" className={vista === id ? 'tab active' : 'tab'} onClick={() => ir(id)}>
      {label}
    </button>
  )
}
