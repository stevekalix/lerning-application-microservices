import { Component, type ButtonHTMLAttributes, type ReactNode, useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, BookOpen, LoaderCircle, RefreshCw, Search, X } from 'lucide-react'
import { brand } from '../../config'
import { message } from '../../services/api'

export function Brand({ to = '/' }: { to?: string }) {
  return <Link className="brand" to={to} aria-label={brand.name}>
    <img width="38" height="38" alt="" src={brand.mark} /><span>{brand.name}</span>
  </Link>
}

export function Button({ busy, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { busy?: boolean }) {
  return <button type="button" {...props} disabled={busy || props.disabled} aria-busy={busy} className={`button ${className}`}>
    {busy && <LoaderCircle className="spin" />}{children}
  </button>
}

export function SearchInput({ value, onChange, label = 'Search courses' }: { value: string; onChange: (s: string) => void; label?: string }) {
  return <div className="search">
    <Search /><input type="search" aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} />
    {value && <button type="button" className="icon-button" aria-label="Clear search" onClick={() => onChange('')}><X /></button>}
  </div>
}

export function PageHeader({ title, description, children }: { title: string; description?: string; children?: ReactNode }) {
  return <header className="page-header spread">
    <div><h1>{title}</h1>{description && <p>{description}</p>}</div>{children}
  </header>
}

export function Loading() {
  return <div className="loading" role="status"><span className="sr-only">Loading…</span>
    <div className="skeleton" /><div className="skeleton" /><div className="skeleton" />
  </div>
}

export function Empty({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return <div className="panel empty"><BookOpen /><h3>{title}</h3>{text && <p>{text}</p>}{children}</div>
}

export function Failure({ error, refetch }: { error: unknown; refetch: () => void }) {
  return <div className="panel empty" role="alert"><AlertCircle /><h3>Couldn’t load this information</h3>
    <p>{message(error)}</p><Button className="secondary" onClick={() => refetch()}><RefreshCw /> Try again</Button></div>
}

type Query<T> = { data?: T; isError: boolean; error: unknown; refetch: () => void }
export function Result<T>({ query, children }: { query: Query<T>; children: (value: T) => ReactNode }) {
  if (query.isError) return <Failure {...query} />
  return query.data == null ? <Loading /> : <>{children(query.data)}</>
}

export function Modal({ title, close, children, drawer = false, busy = false }: {
  title: string; close: () => void; children: ReactNode; drawer?: boolean; busy?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const labelledBy = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className={drawer ? 'drawer' : 'modal'} ref={ref} aria-labelledby={labelledBy}
    onCancel={e => { e.preventDefault(); if (!busy) close() }}
    onClick={e => { if (!busy && e.target === ref.current) close() }}>
    <div className="dialog-body">
      <div className="spread"><h2 id={labelledBy}>{title}</h2>
        <button type="button" className="icon-button" aria-label="Close" disabled={busy} onClick={close}><X /></button></div>
      {children}
    </div>
  </dialog>
}

export class ErrorBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (!this.state.failed) return this.props.children
    return <main className="workspace"><Empty title="Something went wrong" text="Reload the page to try again.">
      <Button onClick={() => window.location.reload()}>Reload</Button>
    </Empty></main>
  }
}
