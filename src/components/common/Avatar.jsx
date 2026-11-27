import { cn } from '../../utils/cn';
import { initials } from '../../utils/format';

const sizes = {
  sm: 'h-7 w-7 text-[10px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
};

export default function Avatar({ user, size = 'md', className }) {
  const name = user?.name || user?.email || '?';
  return (
    <span
      title={name}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300',
        sizes[size],
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
