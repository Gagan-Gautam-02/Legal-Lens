import * as React from 'react';
import { GlassCard } from './glass-card';
import { cn } from '@/lib/utils';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  meta?: string;
  accent?: 'primary' | 'secondary';
  className?: string;
}

export function FeatureCard({
  icon,
  title,
  description,
  meta,
  accent = 'primary',
  className,
}: FeatureCardProps) {
  return (
    <GlassCard
      interactive
      className={cn('flex h-full flex-col justify-between p-6 md:p-7', className)}
    >
      <div>
        <div
          className={cn(
            'mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl border border-border',
            accent === 'primary'
              ? 'bg-primary/10 text-primary'
              : 'bg-secondary/15 text-secondary'
          )}
        >
          {icon}
        </div>
        <h3 className="mb-2.5 text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h3>
        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base max-w-[65ch]">
          {description}
        </p>
      </div>
      {meta && (
        <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4 text-xs font-medium text-muted-foreground">
          <span>{meta}</span>
        </div>
      )}
    </GlassCard>
  );
}

