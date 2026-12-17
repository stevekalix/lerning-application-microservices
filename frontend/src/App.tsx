import { lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { brand } from './config'
import { Empty, Loading } from './components/ui'
import { ProtectedRoute, AdminRoute } from './routes/ProtectedRoute'
import Home from './pages/Home'

const Auth = lazy(() => import('./pages/Auth'))
const AppLayout = lazy(() => import('./layouts/AppLayout'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Courses = lazy(() => import('./pages/Courses'))
const CourseDetails = lazy(() => import('./pages/CourseDetails'))
const MyLearning = lazy(() => import('./pages/MyLearning'))
const MyProgress = lazy(() => import('./pages/MyProgress'))
const VideoPlayer = lazy(() => import('./pages/VideoPlayer'))
const Admin = lazy(() => import('./pages/Admin'))
const Settings = lazy(() => import('./pages/Settings'))

export default function App() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const page = pathname.split('/').filter(Boolean).at(-1)
    document.title = page ? `${/^\d+$/.test(page) ? 'Course' : page.replaceAll('-', ' ').replace(/\b\w/g, c => c.toUpperCase())} · ${brand.name}` : brand.name
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  return <Suspense fallback={<div className="workspace"><Loading /></div>}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Auth key="login" />} />
      <Route path="/register" element={<Auth key="register" register />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:courseId" element={<CourseDetails />} />
          <Route path="/courses/:courseId/video" element={<VideoPlayer />} />
          <Route path="/my-learning" element={<MyLearning />} />
          <Route path="/my-progress" element={<MyProgress />} />
          <Route path="/settings" element={<Settings />} />
          <Route element={<AdminRoute />}><Route path="/admin/courses" element={<Admin />} /></Route>
        </Route>
      </Route>
      <Route path="*" element={<main className="workspace"><Empty title="Page not found">
        <Link to="/" className="button">Back to home</Link>
      </Empty></main>} />
    </Routes>
  </Suspense>
}
