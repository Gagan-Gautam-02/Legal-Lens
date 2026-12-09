'use client';

import type { AnalysisResult, Conversation } from '@/app/actions';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QuestionArea } from '@/components/app/question-area';
import { RiskMeter } from '@/components/app/risk-meter';
import { GlassCard } from '@/components/app/glass-card';
import { Reveal } from '@/components/app/reveal';
import { StatPill } from '@/components/app/stat-pill';
import {
  AlertTriangle,
  BookOpenText,
  FileQuestion,
  FileWarning,
  Info,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';

interface AnalysisDisplayProps {
  analysis?: AnalysisResult;
  tosDocument: string;
  userId: string;
  analysisId: string;
  conversationHistory: Conversation[];
}

export function AnalysisDisplay({
  analysis,
  tosDocument,
  userId,
  analysisId,
  conversationHistory,
}: AnalysisDisplayProps) {
  if (!analysis) {
    return null;
  }
  const { summary, keyClauses, riskGaps } = analysis;

  return (
    <div className="space-y-6">
      {/* Sticky section jump nav */}
      <nav
        aria-label="Analysis sections"
        className="sticky top-16 z-20 -mx-1 flex items-center gap-1.5 overflow-x-auto rounded-2xl border border-border bg-background/85 p-1.5 backdrop-blur-xl"
      >
        {[
          { href: '#section-summary', label: 'Summary' },
          { href: '#section-clauses', label: `Key Clauses (${keyClauses.clauses.length})` },
          {
            href: '#section-risks',
            label: `Risks (${riskGaps.risks.length + riskGaps.ambiguousClauses.length + riskGaps.missingClauses.length})`,
          },
          { href: '#section-ask', label: 'Ask AI' },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Risk Meter */}
      <Reveal delayMs={0}>
        <RiskMeter riskGaps={riskGaps} />
      </Reveal>

      {/* Summary */}
      <Reveal delayMs={60}>
        <GlassCard id="section-summary" className="scroll-mt-32 p-6">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpenText className="h-4 w-4" />
            </span>
            <h2 className="font-headline text-xl font-semibold tracking-tight text-foreground">
              Overall Summary
            </h2>
          </div>
          <p className="max-w-[68ch] text-sm leading-relaxed text-foreground/85 sm:text-base">
            {summary.summary}
          </p>
        </GlassCard>
      </Reveal>

      {/* Key Clauses */}
      <Reveal delayMs={120}>
        <GlassCard id="section-clauses" className="scroll-mt-32 p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                <KeyRound className="h-4 w-4" />
              </span>
              <h2 className="font-headline text-xl font-semibold tracking-tight text-foreground">
                Key Clause Breakdown
              </h2>
            </div>
            <StatPill variant="secondary">{keyClauses.clauses.length} clauses</StatPill>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {keyClauses.clauses.map((clause, index) => (
              <AccordionItem
                value={`item-${index}`}
                key={index}
                className="border-border/60"
              >
                <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:text-primary hover:no-underline sm:text-base">
                  {clause.clauseName}
                </AccordionTrigger>
                <AccordionContent className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                  {clause.explanation}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </GlassCard>
      </Reveal>

      {/* Risk & Gap Analysis */}
      <Reveal delayMs={180}>
        <GlassCard id="section-risks" className="scroll-mt-32 p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <h2 className="font-headline text-xl font-semibold tracking-tight text-foreground">
              Risk & Gap Analysis
            </h2>
          </div>
          <Tabs defaultValue="risks">
            <TabsList className="grid h-auto w-full grid-cols-3 rounded-xl p-1">
              <TabsTrigger value="risks" className="rounded-lg py-2 text-xs sm:text-sm">
                Risks ({riskGaps.risks.length})
              </TabsTrigger>
              <TabsTrigger value="ambiguous" className="rounded-lg py-2 text-xs sm:text-sm">
                Ambiguous ({riskGaps.ambiguousClauses.length})
              </TabsTrigger>
              <TabsTrigger value="missing" className="rounded-lg py-2 text-xs sm:text-sm">
                Missing ({riskGaps.missingClauses.length})
              </TabsTrigger>
            </TabsList>
            <div className="mt-4 min-h-[140px] rounded-xl border border-border/60 bg-background/50 p-4 sm:p-5">
              <TabsContent value="risks" className="mt-0">
                <AnalysisList
                  items={riskGaps.risks}
                  icon={<AlertTriangle className="h-4 w-4 text-destructive" />}
                  tone="border-destructive/20 bg-destructive/5"
                />
              </TabsContent>
              <TabsContent value="ambiguous" className="mt-0">
                <AnalysisList
                  items={riskGaps.ambiguousClauses}
                  icon={<FileWarning className="h-4 w-4 text-yellow-500" />}
                  tone="border-yellow-500/20 bg-yellow-500/5"
                />
              </TabsContent>
              <TabsContent value="missing" className="mt-0">
                <AnalysisList
                  items={riskGaps.missingClauses}
                  icon={<FileQuestion className="h-4 w-4 text-secondary" />}
                  tone="border-secondary/20 bg-secondary/5"
                />
              </TabsContent>
            </div>
          </Tabs>
        </GlassCard>
      </Reveal>

      {/* Interactive Q&A Chat */}
      <div id="section-ask" className="scroll-mt-32">
        <QuestionArea
          tosDocument={tosDocument}
          userId={userId}
          analysisId={analysisId}
          conversations={conversationHistory}
        />
      </div>

      {/* Compact Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p>
          <span className="font-medium text-foreground">AI-generated, not legal advice.</span>{' '}
          This analysis is for informational purposes only. Consult a qualified legal professional for formal legal decisions.
        </p>
      </div>
    </div>
  );
}

function AnalysisList({
  items,
  icon,
  tone,
}: {
  items: string[];
  icon: React.ReactNode;
  tone: string;
}) {
  if (items.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        No items flagged in this category.
      </p>
    );
  }
  return (
    <ul className="space-y-2.5">
      {items.map((item, index) => (
        <li
          key={index}
          className={`flex items-start gap-3 rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed text-foreground/90 ${tone}`}
        >
          <span className="mt-0.5 shrink-0">{icon}</span>
          <span className="max-w-[68ch]">{item}</span>
        </li>
      ))}
    </ul>
  );
}
