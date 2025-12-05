import { cn } from '@/lib/utils';

interface RateToggleButtonProps {
  name: string;
  color: string;
  active: boolean;
  onClick: () => void;
}

export function RateToggleButton({ name, color, active, onClick }: RateToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-4 py-2 rounded-lg font-medium transition-all duration-200',
        active
          ? 'bg-foreground text-background shadow-md'
          : 'bg-muted text-muted-foreground hover:bg-accent'
      )}
    >
      <span
        className="inline-block w-3 h-3 rounded-full mr-2"
        style={{ backgroundColor: color }}
      />
      {name}
    </button>
  );
}
