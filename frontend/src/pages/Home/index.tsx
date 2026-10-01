import React, { Suspense, lazy, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import {
  ArrowRight,
  Play,
  BookOpen,
  Trophy,
  Users,
  TrendingUp,
  CheckCircle,
  Star,
  Zap,
  Globe,
  Code2,
  Database,
  Cloud,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import CourseCard from '../../components/course/CourseCard';
import { mockCourses } from '../../data/mockCourses';
import { fadeUp, staggerContainer } from '../../animations/variants';

// Stats data
const stats = [
  { label: 'Active Students', value: '12,500+', icon: Users },
  { label: 'Courses Available', value: '150+', icon: BookOpen },
  { label: 'Completion Rate', value: '94%', icon: Trophy },
  { label: 'Expert Instructors', value: '45+', icon: Star },
];

const features = [
  {
    icon: Zap,
    title: 'Hands-on Projects',
    desc: 'Build real portfolio projects with guided mentorship and industry-standard tools.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10 border-amber-500/20',
  },
  {
    icon: Globe,
    title: 'Learn Anywhere',
    desc: 'Access courses on any device, download for offline learning, and study at your pace.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10 border-cyan-500/20',
  },
  {
    icon: TrendingUp,
    title: 'Track Progress',
    desc: 'Visual dashboards, streak tracking, and milestone achievements keep you motivated.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10 border-indigo-500/20',
  },
  {
    icon: Trophy,
    title: 'Earn Certificates',
    desc: 'Industry-recognized certificates you can share on LinkedIn and your portfolio.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10 border-violet-500/20',
  },
];

const categories = [
  { icon: Code2, label: 'Backend', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
  { icon: Globe, label: 'Frontend', color: 'text-cyan-400', bg: 'bg-cyan-500/10 border-cyan-500/20' },
  { icon: Cloud, label: 'Cloud & DevOps', color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
  { icon: Database, label: 'Database', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
];

// Floating particle background
const ParticleField: React.FC = () => {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: Math.random() * 15 + 10,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-indigo-400/20"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{
            y: [0, -30, 0],
            opacity: [0.2, 0.6, 0.2],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

// 3D Floating Learning Scene
const HeroVisual: React.FC = () => {
  const cards = [
    { label: 'Spring Boot', color: 'from-blue-500 to-indigo-600', icon: '☕', y: 0, delay: 0 },
    { label: 'React Dev', color: 'from-cyan-500 to-blue-600', icon: '⚛️', y: 1, delay: 0.2 },
    { label: 'Microservices', color: 'from-violet-500 to-purple-600', icon: '🔧', y: 2, delay: 0.4 },
  ];

  return (
    <div className="relative w-full h-[500px] flex items-center justify-center">
      {/* Glow circle */}
      <div className="absolute w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute w-60 h-60 rounded-full bg-violet-500/10 blur-2xl" />

      {/* Central laptop mockup */}
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative z-10"
      >
        <div className="w-80 h-52 bg-[#111827] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
          {/* Screen header */}
          <div className="flex items-center gap-1.5 px-4 py-3 bg-[#0d1117] border-b border-white/5">
            <div className="w-3 h-3 rounded-full bg-red-500/70" />
            <div className="w-3 h-3 rounded-full bg-amber-500/70" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/70" />
            <div className="flex-1 mx-4">
              <div className="h-4 bg-white/5 rounded-full text-xs text-slate-500 flex items-center px-2">
                learanhub.dev/courses
              </div>
            </div>
          </div>
          {/* Code lines */}
          <div className="p-4 font-mono text-xs space-y-1.5">
            <div className="flex gap-2">
              <span className="text-violet-400">const</span>
              <span className="text-cyan-400">course</span>
              <span className="text-white">=</span>
              <span className="text-emerald-400">'Spring Boot'</span>
            </div>
            <div className="flex gap-2">
              <span className="text-violet-400">async</span>
              <span className="text-blue-400">function</span>
              <span className="text-amber-400">learn</span>
              <span className="text-white">()</span>
              <span className="text-white">{'{'}</span>
            </div>
            <div className="pl-4 flex gap-2">
              <span className="text-violet-400">await</span>
              <span className="text-cyan-400">enroll</span>
              <span className="text-white">(course)</span>
            </div>
            <div className="pl-4 flex gap-2">
              <span className="text-violet-400">await</span>
              <span className="text-cyan-400">build</span>
              <span className="text-white">(project)</span>
            </div>
            <div className="flex gap-2">
              <span className="text-white">{'}'}</span>
            </div>
            <div className="h-4 flex items-center gap-1 mt-2">
              <span className="text-emerald-400">✓</span>
              <span className="text-slate-400">68% Complete</span>
              <div className="flex-1 h-1 bg-white/5 rounded-full ml-2">
                <div className="w-2/3 h-full bg-indigo-500 rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Floating mini cards */}
      {cards.map((card, i) => (
        <motion.div
          key={card.label}
          className={`absolute px-3 py-2 rounded-xl border border-white/10 bg-[#111827] backdrop-blur-xl shadow-xl text-xs font-medium text-white flex items-center gap-2`}
          style={{
            top: `${20 + i * 25}%`,
            right: i % 2 === 0 ? '0' : 'auto',
            left: i % 2 !== 0 ? '0' : 'auto',
          }}
          animate={{ y: [0, -8, 0], x: [0, i % 2 === 0 ? 4 : -4, 0] }}
          transition={{
            duration: 3 + i,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: card.delay,
          }}
        >
          <span>{card.icon}</span>
          <span>{card.label}</span>
        </motion.div>
      ))}

      {/* Progress indicator */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        className="absolute bottom-8 right-4 px-4 py-3 rounded-2xl bg-[#111827] border border-emerald-500/30 shadow-xl text-xs"
      >
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-semibold">7-day streak! 🔥</span>
        </div>
        <p className="text-slate-400">Keep learning to maintain it</p>
      </motion.div>
    </div>
  );
};

const Home: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#080B12] text-white">
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <ParticleField />

        {/* Background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none" />

        {/* Gradient orb */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Hero text */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="visible"
              className="space-y-8"
            >
              {/* Badge */}
              <motion.div variants={fadeUp}>
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-300 font-medium">
                  <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                  Industry-Level Learning Platform
                </span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-[1.05] tracking-tight"
              >
                <span className="text-white">Learn.</span>
                <br />
                <span className="text-white">Build.</span>
                <br />
                <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-cyan-400 bg-clip-text text-transparent">
                  Master.
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-lg text-slate-400 leading-relaxed max-w-lg"
              >
                Build real-world skills through structured courses, hands-on learning, 
                and measurable progress. Join 12,500+ developers leveling up their careers.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/courses')}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Explore Courses
                </Button>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => navigate('/register')}
                  leftIcon={<Play className="w-4 h-4" />}
                >
                  Start Learning Free
                </Button>
              </motion.div>

              {/* Trust indicators */}
              <motion.div variants={fadeUp} className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-2">
                  {['A', 'R', 'S', 'M', 'P'].map((char, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full border-2 border-[#080B12] bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-xs font-bold text-white"
                    >
                      {char}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">Loved by 12,500+ learners</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right: Hero visual */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative"
            >
              <HeroVisual />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto mb-4">
                  <stat.icon className="w-6 h-6 text-indigo-400" />
                </div>
                <p className="text-3xl font-extrabold text-white mb-1">{stat.value}</p>
                <p className="text-sm text-slate-400">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Popular Courses Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <p className="text-indigo-400 text-sm font-semibold uppercase tracking-widest mb-2">
                Most Popular
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-white">
                Trending Courses
              </h2>
              <p className="text-slate-400 mt-2">
                Industry-relevant content built by expert practitioners
              </p>
            </div>
            <Link
              to="/courses"
              className="hidden sm:flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              View all courses <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {mockCourses.slice(0, 6).map((course) => (
              <motion.div key={course.id} variants={fadeUp}>
                <CourseCard course={course} />
              </motion.div>
            ))}
          </motion.div>

          <div className="text-center mt-10 sm:hidden">
            <Button variant="outline" size="md" onClick={() => navigate('/courses')}>
              View All Courses
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-[#0a0e1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <p className="text-indigo-400 text-sm font-semibold uppercase tracking-widest mb-2">
              Explore By Domain
            </p>
            <h2 className="text-3xl font-bold text-white">Learning Tracks</h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className={`flex flex-col items-center gap-3 p-6 rounded-2xl border cursor-pointer transition-all ${cat.bg} hover:scale-[1.02]`}
                onClick={() => navigate(`/courses?category=${cat.label}`)}
              >
                <div className={`w-12 h-12 rounded-xl ${cat.bg} border flex items-center justify-center`}>
                  <cat.icon className={`w-6 h-6 ${cat.color}`} />
                </div>
                <span className="font-semibold text-white text-sm">{cat.label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-indigo-400 text-sm font-semibold uppercase tracking-widest mb-2">
              Why LearnHub
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Built for Developers
            </h2>
            <p className="text-slate-400 mt-3 max-w-xl mx-auto">
              Everything you need to go from learner to industry professional
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`flex gap-5 p-6 rounded-2xl border ${feature.bg}`}
              >
                <div className={`w-12 h-12 rounded-xl ${feature.bg} border flex items-center justify-center flex-shrink-0`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1.5">{feature.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative p-12 rounded-3xl bg-gradient-to-br from-indigo-600/20 via-violet-600/10 to-cyan-600/10 border border-indigo-500/20 overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15),transparent_70%)] pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-4xl font-extrabold text-white mb-4">
                Ready to start learning?
              </h2>
              <p className="text-slate-300 mb-8 max-w-md mx-auto">
                Join thousands of developers who have already transformed their careers.
                Start your free account today.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => navigate('/register')}
                  rightIcon={<ArrowRight className="w-5 h-5" />}
                >
                  Create Free Account
                </Button>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={() => navigate('/courses')}
                >
                  Browse Courses
                </Button>
              </div>
              <div className="flex items-center justify-center gap-6 mt-8 text-sm text-slate-400">
                {['No credit card required', 'Free courses available', 'Cancel anytime'].map((item) => (
                  <div key={item} className="flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">LearnHub</span>
            </div>
            <p className="text-sm text-slate-500">
              © 2026 LearnHub. Built with ❤️ for developers.
            </p>
            <div className="flex gap-6 text-sm text-slate-500">
              <Link to="/courses" className="hover:text-slate-300 transition-colors">Courses</Link>
              <Link to="/login" className="hover:text-slate-300 transition-colors">Login</Link>
              <Link to="/register" className="hover:text-slate-300 transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
