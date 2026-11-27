import { AlertTriangle, RotateCcw } from 'lucide-react';

import Button from './Button';
import EmptyState from './EmptyState';

export default function ErrorState({
  title = 'Could not load this data',
  message = 'Please try again in a moment.',
  onRetry,
}) {
  return (
    <EmptyState
      icon={AlertTriangle}
      title={title}
      description={message}
      action={
        onRetry && (
          <Button variant="secondary" size="sm" icon={RotateCcw} onClick={onRetry}>
            Try again
          </Button>
        )
      }
    />
  );
}
