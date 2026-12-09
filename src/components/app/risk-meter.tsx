'use client';

import type { AnalyzeRiskGapsOutput } from '@/app/actions';
import { GlassCard } from '@/components/app/glass-card';
import { StatPill } from '@/components/app/stat-pill';
import { cn } from '@/lib/utils';
import { Shield, ShieldAlert, ShieldCheck } from 'lucide-react';
import React from 'react';

interface RiskMeterProps {
  riskGaps: AnalyzeRiskGapsOutput;
}

const calculateRiskScore = (riskGaps: AnalyzeRiskGapsOutput): number => {
  const riskWeight = 3;
  const ambiguousWeight = 2;
  const missingWeight = 1;

  const score =
    riskGaps.risks.length * riskWeight +
    riskGaps.ambiguousClauses.length * ambiguousWeight +
    riskGaps.missingClauses.length * missingWeight;

  const maxScore = 30;
  return Math.round(Math.min((score / maxScore) * 100, 100));
};

const getRiskLevel = (
  score: number
): {
  level: 'Low' | 'Medium' | 'High';
  icon: React.ReactNode;
  badgeClass: string;
  strokeClass: string;
} => {
  if (score < 33) {
    return {
      level: 'Low',
      icon: <ShieldCheck className="h-4 w-4 text-green-500" />,
      badgeClass: 'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-400',
      strokeClass: 'text-green-500',
    };
  }
  if (score < 66) {
    return {
      level: 'Medium',
      icon: <Shield className="h-4 w-4 text-yellow-500" />,
      badgeClass: 'border-yellow-500/30 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400',
      strokeClass: 'text-yellow-500',
    };
  }
  return {
    level: 'High',
    icon: <ShieldAlert className="h-4 w-4 text-red-500" />,
    badgeClass: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    strokeClass: 'text-red-500',
  };
};

export function RiskMeter({ riskGaps }: RiskMeterProps) {
  const targetScore = calculateRiskScore(riskGaps);
  const [displayScore, setDisplayScore] = React.useState(0);
  const { level, icon, badgeClass, strokeClass } = getRiskLevel(targetScore);

  React.useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayScore(targetScore);
      return;
    }

    let frame = 0;
    const duration = 550;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(targetScore * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [targetScore]);

  // Semicircle arc math (radius 56, circumference PI * 56 ≈ 175.93)
  const radius = 56;
  const arcLength = Math.PI * radius;
  const dashOffset = arcLength - (arcLength * displayScore) / 100;

  return (
    <GlassCard className="p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-headline text-lg font-semibold tracking-tight text-foreground">
                Document Risk Level
              </h2>
              <p className="text-xs text-muted-foreground">
                Weighted score across identified risks, ambiguity, and missing clauses
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold',
                badgeClass
              )}
            >
              {icon}
              {level} Risk
            </span>
            <StatPill>{riskGaps.risks.length} Risks</StatPill>
            <StatPill>{riskGaps.ambiguousClauses.length} Ambiguous</StatPill>
            <StatPill>{riskGaps.missingClauses.length} Missing</StatPill>
          </div>
        </div>

        {/* Semicircle gauge */}
        <div className="flex flex-col items-center justify-center self-center sm:self-auto">
          <div className="relative h-[84px] w-[144px]">
            <svg
              viewBox="0 0 140 80"
              className="h-full w-full overflow-visible"
              aria-label={`Risk score ${targetScore} out of 100 (${level})`}
            >
              <path
                d="M 14 70 A 56 56 0 0 1 126 70"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                className="text-muted/60"
              />
              <path
                d="M 14 70 A 56 56 0 0 1 126 70"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={arcLength}
                strokeDashoffset={dashOffset}
                className={cn('transition-[stroke-dashoffset] duration-300 ease-smooth', strokeClass)}
              />
            </svg>
            <div className="absolute inset-x-0 bottom-0 text-center">
              <span className="font-headline text-2xl font-bold tracking-tight text-foreground">
                {displayScore}
              </span>
              <span className="text-xs text-muted-foreground">/100</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
