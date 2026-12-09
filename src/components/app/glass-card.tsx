import * as React from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, interactive = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-2xl border border-border text-card-foreground',
        interactive ? 'glass-card-interactive' : 'glass-card',
        className
      )}
      {...props}
    />
  )
);
GlassCard.displayName = 'GlassCard';

