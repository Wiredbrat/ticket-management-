import { cn } from '../../utils/cn';
import { Card } from './Card';

function Bar({ className }) {
  return <div className={cn('animate-pulse rounded bg-slate-200 dark:bg-slate-800', className)} />;
}

export default function LoadingSkeleton({ variant = 'card', rows = 5, columns = 5 }) {
  if (variant === 'table') {
    return (
      <>
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <tr key={rowIndex}>
            {Array.from({ length: columns }).map((_, columnIndex) => (
              <td key={columnIndex} className="table-cell">
                <Bar className={cn('h-3.5', columnIndex === 1 ? 'w-4/5' : 'w-2/3')} />
              </td>
            ))}
          </tr>
        ))}
      </>
    );
  }

  if (variant === 'cards') {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: rows }).map((_, index) => (
          <Card key={index} className="p-5">
            <Bar className="h-3 w-1/2" />
            <Bar className="mt-4 h-7 w-1/3" />
          </Card>
        ))}
      </div>
    );
  }

  if (variant === 'detail') {
    return (
      <div className="space-y-5">
        <Card className="p-6">
          <Bar className="h-6 w-2/3" />
          <Bar className="mt-4 h-3 w-1/3" />
          <Bar className="mt-6 h-20 w-full" />
        </Card>
        <Card className="p-6">
          <Bar className="h-4 w-1/4" />
          <Bar className="mt-4 h-16 w-full" />
        </Card>
      </div>
    );
  }

  return (
    <Card className="p-6">
      <Bar className="h-4 w-1/3" />
      <Bar className="mt-4 h-3 w-full" />
      <Bar className="mt-2 h-3 w-4/5" />
    </Card>
  );
}
