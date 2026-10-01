import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, GraduationCap, ArrowRight, BookOpen, Code2, TrendingUp } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import { fadeUp, slideInLeft, slideInRight } from '../../animations/variants';

const features = [
  { icon: BookOpen, text: '150+ expert-crafted courses' },
  { icon: Code2, text: 'Hands-on coding projects' },
  { icon: TrendingUp, text: 'Track your progress daily' },
];

const Login: React.FC = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = 'Enter a valid email';
    if (!form.password) newErrors.password = 'Password is required';
    else if (form.password.length < 6) newErrors.password = 'Password must be at least 6 characters';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      await login({ email: form.email, password: form.password });
      toast.success('Welcome back! Login successful.');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid email or password. Please try again.';
      toast.error(message);
      setErrors({ password: message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B12] flex">
      {/* Left panel - Branding */}
      <motion.div
        variants={slideInLeft}
        initial="hidden"
        animate="visible"
        className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-[#0d1117] to-[#111827] border-r border-white/5 p-12"
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white">Learn<span className="text-indigo-400">Hub</span></span>
        </div>

        {/* Center content */}
        <div>
          <div className="relative mb-10">
            {/* Floating cards visual */}
            <div className="relative w-80 h-72">
              <div className="absolute inset-0 bg-indigo-500/5 rounded-3xl blur-2xl" />
              {[
                { label: 'Spring Boot', pct: 68, color: 'indigo', top: 0, left: 0 },
                { label: 'React Dev', pct: 45, color: 'cyan', top: 100, left: 40 },
                { label: 'DevOps', pct: 82, color: 'violet', top: 200, left: 20 },
              ].map((card, i) => (
                <motion.div
                  key={card.label}
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
                  className="absolute px-4 py-3 rounded-2xl bg-[#1a2035] border border-white/10 shadow-xl min-w-[180px]"
                  style={{ top: card.top, left: card.left }}
                >
                  <p className="text-xs text-slate-400 mb-2">{card.label}</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full">
                      <div
                        className={`h-full rounded-full bg-${card.color}-500`}
                        style={{ width: `${card.pct}%` }}
                      />
                    </div>
                    <span className={`text-xs font-semibold text-${card.color}-400`}>{card.pct}%</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <h2 className="text-3xl font-bold text-white mb-4 leading-tight">
            Continue your<br />
            <span className="text-indigo-400">learning journey</span>
          </h2>
          <p className="text-slate-400 mb-8 leading-relaxed">
            Pick up right where you left off. Your courses, progress, and achievements are waiting for you.
          </p>

          <div className="space-y-4">
            {features.map((f) => (
              <div key={f.text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-4 h-4 text-indigo-400" />
                </div>
                <span className="text-sm text-slate-300">{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-600">© 2026 LearnHub. All rights reserved.</p>
      </motion.div>

      {/* Right panel - Form */}
      <motion.div
        variants={slideInRight}
        initial="hidden"
        animate="visible"
        className="flex-1 flex items-center justify-center p-6 sm:p-12"
      >
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-white">Learn<span className="text-indigo-400">Hub</span></span>
          </div>

          <motion.div variants={fadeUp}>
            <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
            <p className="text-slate-400 mb-8">Sign in to continue learning</p>
          </motion.div>

          <motion.form variants={fadeUp} onSubmit={handleSubmit} className="space-y-5" noValidate>
            <Input
              id="login-email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => {
                setForm((f) => ({ ...f, email: e.target.value }));
                if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4" />}
              autoComplete="email"
            />

            <Input
              id="login-password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => {
                setForm((f) => ({ ...f, password: e.target.value }));
                if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
              }}
              error={errors.password}
              leftIcon={<Lock className="w-4 h-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex={-1}
                  className="hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer text-slate-400 hover:text-slate-300">
                <input type="checkbox" className="w-4 h-4 rounded bg-white/5 border-white/10 text-indigo-500 focus:ring-indigo-500" />
                Remember me
              </label>
              <a href="#" className="text-indigo-400 hover:text-indigo-300 transition-colors">
                Forgot password?
              </a>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full"
              rightIcon={<ArrowRight className="w-5 h-5" />}
            >
              Sign In
            </Button>
          </motion.form>

          <motion.div variants={fadeUp} className="mt-8 text-center">
            <p className="text-sm text-slate-400">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                Create one free
              </Link>
            </p>
          </motion.div>

          {/* Demo credentials */}
          <motion.div
            variants={fadeUp}
            className="mt-6 p-4 rounded-xl border border-white/5 bg-white/2 text-xs text-slate-500"
          >
            <p className="font-medium text-slate-400 mb-1">Demo Credentials</p>
            <p>Student: student@example.com / password123</p>
            <p>Admin: admin@example.com / admin123</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;
