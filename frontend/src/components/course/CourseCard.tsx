import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Users, Clock, ArrowRight, BookOpen, BarChart } from 'lucide-react';
import type { Course } from '../../types/course';
import Badge from '../ui/Badge';
import { getLevelColor, truncate } from '../../utils/formatters';

interface CourseCardProps {
  course: Course;
  progress?: number;
  enrolled?: boolean;
}

const categoryColors: Record<string, string> = {
  Backend: 'from-blue-500/20 to-indigo-500/20',
  Frontend: 'from-cyan-500/20 to-blue-500/20',
  DevOps: 'from-orange-500/20 to-amber-500/20',
  Cloud: 'from-purple-500/20 to-violet-500/20',
  Database: 'from-emerald-500/20 to-teal-500/20',
  Mobile: 'from-pink-500/20 to-rose-500/20',
};

const categoryIconColor: Record<string, string> = {
  Backend: 'text-blue-400',
  Frontend: 'text-cyan-400',
  DevOps: 'text-orange-400',
  Cloud: 'text-purple-400',
  Database: 'text-emerald-400',
  Mobile: 'text-pink-400',
};

const CourseCard: React.FC<CourseCardProps> = ({ course, progress, enrolled = false }) => {
  const gradientClass = categoryColors[course.category] || 'from-indigo-500/20 to-violet-500/20';
  const iconColorClass = categoryIconColor[course.category] || 'text-indigo-400';

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative flex flex-col bg-[#111827] border border-white/5 rounded-2xl overflow-hidden hover:border-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300"
    >
      {/* Thumbnail */}
      <div className={`relative h-44 bg-gradient-to-br ${gradientClass} overflow-hidden`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <BookOpen className={`w-16 h-16 ${iconColorClass} opacity-30`} />
        </div>
        {/* Category badge */}
        <div className="absolute top-3 left-3">
          <Badge variant="info" className="backdrop-blur-sm bg-black/30 border-white/20 text-white text-xs">
            {course.category}
          </Badge>
        </div>
        {/* Level badge */}
        <div className="absolute top-3 right-3">
          <Badge variant={getLevelColor(course.level)} className="backdrop-blur-sm bg-black/30">
            {course.level === 'BEGINNER' ? 'Beginner' : course.level === 'INTERMEDIATE' ? 'Intermediate' : 'Advanced'}
          </Badge>
        </div>
        {/* Progress bar if enrolled */}
        {enrolled && progress !== undefined && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/40">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.2 }}
              className="h-full bg-indigo-500"
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-semibold text-white text-base leading-snug mb-2 group-hover:text-indigo-300 transition-colors">
          {truncate(course.title, 55)}
        </h3>
        <p className="text-sm text-slate-400 leading-relaxed mb-4 line-clamp-2">
          {truncate(course.description, 100)}
        </p>

        {/* Instructor */}
        <div className="flex items-center gap-2 mb-4">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-[10px] font-bold text-white">
            {course.instructor.charAt(0)}
          </div>
          <span className="text-xs text-slate-400">{course.instructor}</span>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-4">
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="text-amber-400 font-medium">{course.rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            <span>{course.totalStudents.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{course.duration}</span>
          </div>
        </div>

        {/* Progress indicator if enrolled */}
        {enrolled && progress !== undefined && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <BarChart className="w-3.5 h-3.5" />
                Progress
              </div>
              <span className="text-xs font-semibold text-indigo-400">{progress}%</span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
              />
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="mt-auto">
          <Link
            to={`/courses/${course.id}`}
            className="flex items-center justify-between w-full px-4 py-2.5 rounded-xl bg-white/5 hover:bg-indigo-600 text-sm font-medium text-slate-300 hover:text-white transition-all duration-200 group/btn"
          >
            <span>{enrolled ? 'Continue Learning' : 'View Course'}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CourseCard;
