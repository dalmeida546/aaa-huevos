import type { ReactNode } from 'react'
import type { Etapa } from './types'
import { etiquetaEtapa } from './logic'

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {hint ? <small>{hint}</small> : null}
    </label>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="modal-back" onClick={onClose} role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Cerrar">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Notice({ tone, children }: { tone: 'warn' | 'ok'; children: ReactNode }) {
  if (!children) return null
  return (
    <p className={tone === 'ok' ? 'alert alert-ok' : 'alert alert-warn'} role={tone === 'warn' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}

export function TagEtapa({ etapa }: { etapa: Etapa }) {
  const clase =
    etapa === 'postura'
      ? 'tag tag-leaf'
      : etapa === 'pollita' || etapa === 'levante'
        ? 'tag tag-sky'
        : etapa === 'vendida' || etapa === 'muerta' || etapa === 'descartada'
          ? 'tag tag-clay'
          : 'tag tag-yolk'
  return <span className={clase}>{etiquetaEtapa(etapa)}</span>
}
