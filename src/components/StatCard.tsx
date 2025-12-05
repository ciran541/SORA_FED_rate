import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  variant: 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'purple';
  className?: string;
  children?: React.ReactNode;
}

const variantClasses = {
  blue: {
    card: 'stat-card-blue',
    heading: 'text-stat-blue-heading',
    text: 'text-stat-blue-text',
  },
  green: {
    card: 'stat-card-green',
    heading: 'text-stat-green-heading',
    text: 'text-stat-green-text',
  },
  amber: {
    card: 'stat-card-amber',
    heading: 'text-stat-amber-heading',
    text: 'text-stat-amber-text',
  },
  red: {
    card: 'stat-card-red',
    heading: 'text-stat-red-heading',
    text: 'text-stat-red-text',
  },
  slate: {
    card: 'stat-card-slate',
    heading: 'text-muted-foreground',
    text: 'text-foreground',
  },
  purple: {
    card: 'stat-card-purple',
    heading: 'text-stat-purple-heading',
    text: 'text-stat-purple-text',
  },
};

export function StatCard({ title, value, subtitle, variant, className, children }: StatCardProps) {
  const classes = variantClasses[variant];
  
  return (
    <div className={cn('rounded-lg p-4 border animate-fade-in', classes.card, className)}>
      <div className={cn('text-sm font-semibold mb-1', classes.heading)}>{title}</div>
      {children ? (
        children
      ) : (
        <>
          <div className={cn('text-2xl font-bold font-mono', classes.text)}>{value}</div>
          {subtitle && <div className={cn('text-xs mt-1 opacity-80', classes.heading)}>{subtitle}</div>}
        </>
      )}
    </div>
  );
}
