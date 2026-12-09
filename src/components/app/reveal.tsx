'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface RevealProps extends React.HTMLAttributes<HTMLDivElement> {
  delayMs?: number;
  yOffset?: number;
}

export function Reveal({
  children,
  className,
  delayMs = 0,
  yOffset = 12,
  style,
  ...props
}: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        'transition-[opacity,transform] duration-500 ease-smooth will-change-[opacity,transform]',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0',
        className
      )}
      style={{
        transitionDelay: visible ? `${delayMs}ms` : '0ms',
        transform: visible ? 'translateY(0px)' : `translateY(${yOffset}px)`,
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

