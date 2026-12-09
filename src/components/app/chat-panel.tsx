'use client';

import * as React from 'react';
import { Bot, Check, Copy, Loader2, MessageSquare, Send, Sparkles, User } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { GlassCard } from '@/components/app/glass-card';
import { cn } from '@/lib/utils';
import type { Conversation } from '@/app/actions';

interface ChatPanelProps {
  title?: string;
  subtitle?: string;
  conversations: Conversation[];
  suggestedQuestions: string[];
  isAnswering: boolean;
  onAsk: (question: string) => Promise<boolean>;
  placeholder?: string;
}

function formatTimestamp(createdAt: any): string | null {
  if (!createdAt) return null;
  try {
    const date =
      typeof createdAt?.toDate === 'function'
        ? createdAt.toDate()
        : createdAt instanceof Date
        ? createdAt
        : null;
    if (!date) return null;
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return null;
  }
}

export function ChatPanel({
  title = 'Ask Legal Lens',
  subtitle = 'Get plain-language answers grounded in this document.',
  conversations,
  suggestedQuestions,
  isAnswering,
  onAsk,
  placeholder = 'Ask a question… (Enter to send, Shift+Enter for new line)',
}: ChatPanelProps) {
  const [input, setInput] = React.useState('');
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [conversations.length, isAnswering]);

  const handleSubmit = async (questionText?: string) => {
    const trimmed = (questionText ?? input).trim();
    if (!trimmed || trimmed.length < 5 || isAnswering) return;
    if (!questionText) {
      setInput('');
    }
    const ok = await onAsk(trimmed);
    if (!ok && !questionText) {
      setInput(trimmed);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSubmit();
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <GlassCard className="flex flex-col overflow-hidden">
      <div className="border-b border-border/60 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <MessageSquare className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-headline text-lg font-semibold tracking-tight text-foreground">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>
      </div>

      {/* Messages area */}
      <div
        className="max-h-[420px] min-h-[220px] space-y-5 overflow-y-auto px-5 py-5 sm:px-6"
        aria-live="polite"
      >
        {conversations.length === 0 && !isAnswering ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-primary/10 text-primary">
              <Sparkles className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-foreground">No questions asked yet</p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Try one of the starter questions below or ask anything specific.
            </p>
          </div>
        ) : (
          conversations.map((entry) => {
            const time = formatTimestamp(entry.createdAt);
            return (
              <div key={entry.id} className="space-y-3">
                {/* User bubble */}
                <div className="flex items-start justify-end gap-2.5">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-primary/25 bg-primary/10 px-4 py-3 text-sm text-foreground">
                    <p className="whitespace-pre-wrap leading-relaxed">{entry.question}</p>
                    {time && (
                      <p className="mt-1.5 text-right text-[11px] text-muted-foreground">
                        {time}
                      </p>
                    )}
                  </div>
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-muted text-foreground">
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Assistant bubble */}
                <div className="flex items-start gap-2.5">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback className="bg-secondary text-secondary-foreground">
                      <Bot className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="group relative max-w-[85%] rounded-2xl rounded-tl-sm border border-border bg-background/80 px-4 py-3 text-sm text-foreground">
                    <div className="mb-1 flex items-center justify-between gap-4">
                      <span className="text-xs font-semibold text-secondary">
                        Legal Lens AI
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry.id, entry.answer)}
                        aria-label="Copy answer"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {copiedId === entry.id ? (
                          <Check className="h-3.5 w-3.5 text-green-500" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="max-w-[65ch] whitespace-pre-wrap leading-relaxed text-foreground/90">
                      {entry.answer}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {isAnswering && (
          <div className="flex items-start gap-2.5">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback className="bg-secondary text-secondary-foreground">
                <Bot className="h-4 w-4" />
              </AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-border bg-background/80 px-4 py-3 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Reading context and drafting answer…</span>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Suggested starter chips */}
      {suggestedQuestions.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-border/50 bg-background/40 px-5 py-3 sm:px-6">
          {suggestedQuestions.map((q) => (
            <button
              key={q}
              type="button"
              disabled={isAnswering}
              onClick={() => void handleSubmit(q)}
              className="rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
      )}

      {/* Bottom composer */}
      <div className="border-t border-border/60 bg-background/60 p-4 sm:px-6">
        <div className="flex items-end gap-2.5">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isAnswering}
            rows={1}
            aria-label="Ask a follow-up question"
            className="min-h-[44px] max-h-32 resize-none rounded-xl bg-background/90 py-2.5"
          />
          <Button
            type="button"
            size="icon"
            disabled={isAnswering || input.trim().length < 5}
            onClick={() => void handleSubmit()}
            aria-label="Send question"
            className={cn('shrink-0')}
          >
            {isAnswering ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </GlassCard>
  );
}

