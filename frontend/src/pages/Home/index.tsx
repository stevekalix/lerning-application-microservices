import { useState } from 'react'
import { ArrowRight, BookOpen, ChartNoAxesColumn, Compass, Menu, NotebookPen, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Brand, Modal } from '../../components/ui'
import { brand } from '../../config'
import { useAuth } from '../../context/AuthContext'
import { ThemeToggle } from '../../context/ThemeContext'

const features = [
  { Icon: Compass, title: 'Discover courses', text: 'Search by topic or instructor and find a course that fits your goals.' },
  { Icon: BookOpen, title: 'Learn at your pace', text: 'Keep your courses together and pick up where you left off.' },
  { Icon: ChartNoAxesColumn, title: 'Track your progress', text: 'See how far you’ve come with a breakdown of every course.' },
  { Icon: NotebookPen, title: 'Take personal notes', text: 'Save ideas to your account and revisit them as you study.' },
]

const steps = [
  ['Create your account', 'Sign up with your email to open your personal dashboard.'],
  ['Choose a course', 'Browse the catalog, read the overview and enroll when you’re ready.'],
  ['Keep learning', 'Return to My Learning to review notes and update your course progress.'],
]

export default function Home() {
  const user = useAuth()
  const [menu, setMenu] = useState(false)
  const start = user ? (user.role === 'ADMIN' ? '/admin/courses' : '/dashboard') : '/register'
  const links = <nav className="public-links" aria-label="Main">
    <a href="#home" onClick={() => setMenu(false)}>Home</a>
    <a href="#features" onClick={() => setMenu(false)}>Features</a>
    <a href="#how" onClick={() => setMenu(false)}>How it works</a>
    <a href="#discover" onClick={() => setMenu(false)}>Courses</a>
  </nav>
  const cta = <Link to={start} className="button">{user ? 'Dashboard' : 'Get started'} <ArrowRight /></Link>

  return <div className="landing" id="home">
    <header className="public-header"><div className="wrap spread">
      <Brand />{links}
      <div className="actions"><ThemeToggle />
        {!user && <Link className="login-link" to="/login">Log in</Link>}
        {cta}
        <button className="icon-button menu-trigger" aria-label="Open navigation" onClick={() => setMenu(true)}><Menu /></button>
      </div>
    </div></header>
    {menu && <Modal drawer title={brand.name} close={() => setMenu(false)}>
      {links}{!user && <Link className="button secondary" to="/login">Log in</Link>}{cta}
    </Modal>}
    <main>
      <div className="hero-bg"><section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={16} /> Learning made simple</div>
          <h1>Build skills.<br /><span>Unlock <span className="accent-word">potential.<svg aria-hidden="true" viewBox="0 0 300 22" preserveAspectRatio="none">
            <path fill="currentColor" d="M3 14Q119 -7 286 9Q306 12 293 17Q144 9 9 22Q-5 21 3 14Z" />
          </svg></span></span></h1>
          <p>Discover courses, learn at your own pace, and track your progress in one place.</p>
          <div className="actions">{cta}
            <Link className="button secondary" to="/courses"><Compass /> Explore courses</Link>
          </div>
        </div>
        <img className="hero-art" src="/learner.webp" alt="A student wearing headphones studies at a laptop." />
      </section></div>
      <section className="section wrap" id="features">
        <div className="section-title"><span className="kicker">Platform features</span><h2>Everything you need to learn</h2></div>
        <div className="benefits">{features.map(({ title, text, Icon }) =>
          <article className="panel" key={title}><span className="tile"><Icon /></span><h3>{title}</h3><p>{text}</p></article>
        )}</div>
      </section>
      <section className="section steps" id="how"><div className="wrap">
        <div className="section-title"><span className="kicker">How it works</span><h2>Start learning in three steps</h2></div>
        <ol>{steps.map(([title, text], i) => <li key={title}><span>{i + 1}</span><h3>{title}</h3><p>{text}</p></li>)}</ol>
      </div></section>
      <section className="wrap section" id="discover"><div className="callout spread">
        <div><h2>Find your next course</h2><p>{user ? 'Explore the full catalog in your workspace.' : 'Log in to explore the course catalog and enroll.'}</p></div>
        <Link className="button" to="/courses">{user ? 'Explore courses' : 'Log in to explore'} <ArrowRight /></Link>
      </div></section>
    </main>
    <footer><div className="wrap spread"><Brand /><a href="#home">Back to top ↑</a>
      <small>© {new Date().getFullYear()} {brand.name}</small></div></footer>
  </div>
}
