import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, ChartColumn, ChevronDown, ChevronRight, Compass, GraduationCap, LayoutDashboard, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Settings, SquareLibrary } from 'lucide-react'
import { Brand, Modal, SearchInput } from '../components/ui'
import { useUser } from '../context/AuthContext'
import { ThemeToggle } from '../context/ThemeContext'
import { session } from '../services/session'
import { displayName } from '../utils/learning'
import { brand } from '../config'

const nav = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { to: '/courses', label: 'Explore courses', Icon: Compass },
  { to: '/my-learning', label: 'My learning', Icon: BookOpen },
  { to: '/my-progress', label: 'My progress', Icon: ChartColumn },
  { to: '/admin/courses', label: 'Manage courses', Icon: SquareLibrary },
  { to: '/settings', label: 'Settings', Icon: Settings },
]

function Navigation({ close }: { close?: () => void }) {
  const user = useUser()
  return <nav className="side-links" aria-label="Workspace">
    {nav.filter(item => !item.to.startsWith('/admin') || user.role === 'ADMIN').map(({ to, Icon, label }) =>
      <NavLink key={to} to={to} title={label} aria-label={label} onClick={close}><Icon /><span>{label}</span></NavLink>)}
    <button title="Log out" aria-label="Log out" onClick={session.end}><LogOut /><span>Log out</span></button>
  </nav>
}

function Account() {
  const user = useUser()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const name = user.name || displayName(user.email)
  useEffect(() => {
    if (!open) return
    function outside(e: Event) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open])
  return <div className="account" ref={ref} onKeyDown={e => {
    if (e.key === 'Escape') { setOpen(false); ref.current?.querySelector('button')?.focus() }
  }}>
    <button className="user-button" aria-expanded={open} aria-label="Account menu" onClick={() => setOpen(!open)}>
      <span className="avatar">{name.split(' ').map(s => s[0]).join('').slice(0, 2)}</span><ChevronDown size={16} />
    </button>
    {open && <div className="panel account-pop">
      <strong>{user.email}</strong><p>{user.role === 'ADMIN' ? 'Administrator' : 'Student'}</p>
      <Link to="/settings" onClick={() => setOpen(false)}><Settings /> Settings</Link>
      <button onClick={session.end}><LogOut /> Log out</button>
    </div>}
  </div>
}

function Breadcrumbs() {
  const { pathname } = useLocation()
  const active = nav.find(item => pathname.startsWith(item.to))
  const inCourse = pathname.startsWith('/courses/')
  const player = pathname.endsWith('/video')
  return <nav className="crumbs" aria-label="Breadcrumb">
    <Link to="/dashboard" aria-label="Dashboard"><GraduationCap /></Link><ChevronRight />
    {inCourse ? <>
      <Link to="/courses">Courses</Link><ChevronRight />
      {player && <><Link to={pathname.slice(0, -6)}>Overview</Link><ChevronRight /></>}
      <span aria-current="page">{player ? 'Learning' : 'Overview'}</span>
    </> : <span aria-current="page">{active?.label}</span>}
  </nav>
}

export default function AppLayout() {
  const user = useUser()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [term, setTerm] = useState('')
  function search(e: FormEvent) {
    e.preventDefault()
    navigate('/courses' + (term.trim() ? '?q=' + encodeURIComponent(term.trim()) : ''))
    setTerm('')
    setDrawer(false)
  }
  const form = <form onSubmit={search} role="search"><SearchInput value={term} onChange={setTerm} /></form>
  return <div className={`shell ${collapsed ? 'collapsed' : ''}`}>
    <a href="#main" className="skip">Skip to content</a>
    <aside className="sidebar"><Brand to="/dashboard" /><Navigation /></aside>
    {drawer && <Modal drawer title={brand.name} close={() => setDrawer(false)}>{form}<Navigation close={() => setDrawer(false)} /></Modal>}
    <div className="shell-body">
      <header className="topbar">
        <button className="icon-button menu-trigger" aria-label="Open navigation" onClick={() => setDrawer(true)}><Menu /></button>
        <button className="icon-button collapse" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={() => setCollapsed(!collapsed)}>{collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}</button>
        <Breadcrumbs />
        <div className="actions">{pathname !== '/courses' && form}<ThemeToggle /><Account /></div>
      </header>
      <main id="main" className="workspace" tabIndex={-1} key={pathname}>
        {user.demo && <div className="demo-strip">Demo account · {user.name} · Sample records and learning statistics</div>}
        <Outlet />
      </main>
    </div>
  </div>
}
