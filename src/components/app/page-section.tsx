import * as React from 'react';
import { cn } from '@/lib/utils';

interface PageSectionProps extends React.HTMLAttributes<HTMLElement> {
  containerClassName?: string;
  size?: 'default' | 'narrow' | 'wide';
}

export function PageSection({
  children,
  className,
  containerClassName,
  size = 'default',
  ...props
}: PageSectionProps) {
  const maxWidth =
    size === 'narrow'
      ? 'max-w-4xl'
      : size === 'wide'
      ? 'max-w-7xl'
      : 'max-w-6xl';

  return (
    <section className={cn('relative py-16 md:py-24', className)} {...props}>
      <div className={cn('container mx-auto w-full px-4 sm:px-6', maxWidth, containerClassName)}>
        {children}
      </div>
    </section>
  );
}

