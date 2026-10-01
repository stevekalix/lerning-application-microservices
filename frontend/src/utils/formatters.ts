export function formatDuration(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function getLevelColor(level: string): 'success' | 'warning' | 'danger' {
  switch (level) {
    case 'BEGINNER': return 'success';
    case 'INTERMEDIATE': return 'warning';
    case 'ADVANCED': return 'danger';
    default: return 'success';
  }
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Backend: 'text-blue-400',
    Frontend: 'text-cyan-400',
    DevOps: 'text-orange-400',
    Cloud: 'text-purple-400',
    Database: 'text-emerald-400',
    Mobile: 'text-pink-400',
    Security: 'text-red-400',
  };
  return colors[category] || 'text-indigo-400';
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '…';
}
