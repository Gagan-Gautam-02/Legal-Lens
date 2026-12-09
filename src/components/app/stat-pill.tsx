import * as React from 'react';
import { cn } from '@/lib/utils';

interface StatPillProps {
  icon?: React.ReactNode;
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary';
  className?: string;
}

export function StatPill({
  icon,
  children,
  variant = 'default',
  className,
}: StatPillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
        variant === 'primary' &&
          'border-primary/30 bg-primary/10 text-primary',
        variant === 'secondary' &&
          'border-secondary/30 bg-secondary/10 text-secondary',
        variant === 'default' &&
          'border-border bg-background/70 text-muted-foreground',
        className
      )}
    >
      {icon}
      {children}
    </span>
  );
}

