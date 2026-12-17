import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { PageHeader } from '../components/ui'
import { useUser } from '../context/AuthContext'

export default function Settings() {
  const { preference, change } = useTheme()
  const user = useUser()
  return <div className="stack">
    <PageHeader title="Settings" />
    <section className="panel padded stack"><h2>Account</h2>
      <p>{user.email} · {user.role === 'ADMIN' ? 'Administrator' : 'Student'}</p>
    </section>
    <section className="panel padded stack">
      <h2>Appearance</h2><p>Choose a theme for this browser. System follows your device’s appearance.</p>
      <div className="actions" role="group" aria-label="Theme">
        {([['light', Sun], ['dark', Moon], ['system', Monitor]] as const).map(([value, Icon]) =>
          <button key={value} className={preference === value ? 'button' : 'button secondary'}
            aria-pressed={preference === value} onClick={() => change(value)}><Icon />{value[0].toUpperCase() + value.slice(1)}</button>)}
      </div>
    </section>
  </div>
}
