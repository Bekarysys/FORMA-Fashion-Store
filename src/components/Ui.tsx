import { useEffect, type ReactNode } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'

export function Modal({ title, description, onClose, children, footer, wide = false }: { title: string; description?: string; onClose: () => void; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onClose])

  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}><section className={`app-modal ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title"><button className="modal-close" onClick={onClose} aria-label="Закрыть"><X size={18}/></button><header className="modal-heading"><h2 id="dialog-title">{title}</h2>{description && <p>{description}</p>}</header><div className="modal-body">{children}</div>{footer && <footer className="modal-footer">{footer}</footer>}</section></div>
}

export function ConfirmDialog({ title, description, onCancel, onConfirm, confirmText = 'Удалить' }: { title: string; description: string; onCancel: () => void; onConfirm: () => void; confirmText?: string }) {
  return <Modal title={title} description={description} onClose={onCancel} footer={<><button className="button-secondary" onClick={onCancel}>Отмена</button><button className="button-danger" onClick={onConfirm}>{confirmText}</button></>}><div className="confirm-symbol"><X size={20}/></div></Modal>
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-heading inner-heading"><div>{eyebrow && <div className="welcome-line">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="heading-actions">{action}</div>}</div>
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-symbol">∅</div><strong>{title}</strong><span>{description}</span>{action}</div>
}

export function StatusBadge({ children, tone }: { children: ReactNode; tone?: string }) {
  const className = `status-badge status-${tone || String(children).replaceAll(' ', '-').toLowerCase()}`
  return <span className={className}><i/>{children}</span>
}

export function Avatar({ name, tone = '' }: { name: string; tone?: string }) {
  const initials = name.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join('')
  return <span className={`avatar avatar-${tone || 'sky'}`} aria-hidden="true">{initials}</span>
}

export function FormField({ label, error, children, hint }: { label: string; error?: string; children: ReactNode; hint?: string }) {
  return <label className={`form-field ${error ? 'field-error' : ''}`}><span>{label}</span>{children}{error && <small>{error}</small>}{hint && !error && <small className="field-hint">{hint}</small>}</label>
}

export function SelectControl({ label, value, options, onChange, className = '' }: { label?: string; value: string; options: string[]; onChange: (value: string) => void; className?: string }) {
  return <label className={`select-control ${className}`} aria-label={label}><select value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select><ChevronDown size={14}/></label>
}

export function Toast({ message, type = 'success', onClose }: { message: string; type?: 'success' | 'error'; onClose: () => void }) {
  useEffect(() => { const timer = window.setTimeout(onClose, 2800); return () => window.clearTimeout(timer) }, [message, onClose])
  return <div className={`toast toast-${type}`} role="status"><span>{type === 'success' ? <Check size={16}/> : <X size={16}/>}</span>{message}<button onClick={onClose} aria-label="Закрыть уведомление"><X size={14}/></button></div>
}

