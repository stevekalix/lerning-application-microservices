import { useState, type FormEvent } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Brand, Button } from '../components/ui'
import { ThemeToggle } from '../context/ThemeContext'
import { useAuth } from '../context/AuthContext'
import { authenticate, message } from '../services/api'

function Password({ confirm = false, register, change }: { confirm?: boolean; register: boolean; change?: (s: string) => void }) {
  const [show, setShow] = useState(false)
  const label = confirm ? 'Confirm password' : 'Password'
  const name = confirm ? 'confirmation' : 'password'
  return <div className="field"><label htmlFor={name}>{label}</label>
    <div className="input-icon"><LockKeyhole />
      <input id={name} name={name} required type={show ? 'text' : 'password'}
        autoComplete={register ? 'new-password' : 'current-password'}
        placeholder={confirm ? 'Re-enter your password' : register ? 'At least 8 characters' : 'Enter your password'}
        onChange={e => change?.(e.target.value)} minLength={register ? 8 : undefined} />
      <button type="button" className="icon-button" onClick={() => setShow(v => !v)}
        aria-label={`${show ? 'Hide' : 'Show'} ${confirm ? 'confirmation' : 'password'}`}>{show ? <EyeOff /> : <Eye />}</button>
    </div>
  </div>
}

export default function Auth({ register = false }: { register?: boolean }) {
  const user = useAuth()
  const { state } = useLocation()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [password, setPassword] = useState('')
  const score = password.length < 8 ? 1 : 2 + Number(/[A-Z]/.test(password) && /[a-z]/.test(password)) +
    Number(/\d/.test(password) && /[^\w\s]/.test(password) && password.length >= 12)

  if (user) {
    const target = typeof state?.from === 'string' && /^\/courses(?:[/?]|$)/.test(state.from) ? state.from : null
    return <Navigate replace to={target ?? (user.role === 'ADMIN' ? '/admin/courses' : '/dashboard')} />
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    const secret = String(form.get('password'))
    if (!secret.trim()) return setError('Enter a password that contains more than spaces.')
    if (register && secret !== form.get('confirmation')) return setError('Passwords do not match.')
    setError('')
    setBusy(true)
    try {
      await authenticate(register, { email: String(form.get('email')), password: secret })
    } catch (err) { setError(message(err)) }
    finally { setBusy(false) }
  }

  return <main className="auth-page">
    <div className="auth-side">
      <img src="/learner.webp" alt="" />
      <h2>Build skills. Unlock potential.</h2>
      <p>Your courses, notes, and progress in one place.</p>
    </div>
    <div className="auth-main">
      <div className="spread"><Brand /><ThemeToggle /></div>
      <form className="auth-form stack" onSubmit={submit}>
        <div><h1>{register ? 'Create your account' : 'Welcome back'}</h1>
          <p>{register ? 'Start learning with a student account.' : 'Log in to continue learning.'}</p></div>
        <div className="field"><label htmlFor="email">Email address</label>
          <div className="input-icon"><Mail /><input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" maxLength={255} /></div>
        </div>
        <Password register={register} change={register ? setPassword : undefined} />
        {register && <>
          {password && <div className="strength" role="status"><meter min={0} max={4} value={score} aria-label="Password strength" />
            {['', 'Weak', 'Fair', 'Good', 'Strong'][score]}</div>}
          <Password confirm register />
        </>}
        {error && <p className="alert" role="alert">{error}</p>}
        <Button busy={busy} type="submit">{register ? 'Create account' : 'Log in'}<ArrowRight /></Button>
        <p>{register ? 'Already have an account?' : 'New here?'}{' '}
          <Link className="text-link" to={register ? '/login' : '/register'} state={state}>{register ? 'Log in' : 'Create an account'}</Link>
        </p>
      </form>
    </div>
  </main>
}
