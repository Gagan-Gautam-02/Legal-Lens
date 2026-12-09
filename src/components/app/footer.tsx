import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Scale } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-background/80 backdrop-blur-md">
      <div className="border-b border-border/60 bg-accent/15 py-12 md:py-16">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2">
              <h2 className="font-headline text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Ready to read the fine print with clarity?
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Create a free account to analyze Terms of Service, spot risks, and map startup legal pathways.
              </p>
            </div>
            <Button asChild size="lg" className="shrink-0">
              <Link href="/signup">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-medium text-foreground">
          <Scale className="h-4 w-4 text-primary" />
          <span>Legal Lens</span>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <Link href="/#how-it-works" className="transition-colors hover:text-foreground">
            How it works
          </Link>
          <Link href="/#features" className="transition-colors hover:text-foreground">
            Features
          </Link>
          <Link href="/dashboard" className="transition-colors hover:text-foreground">
            Analyzer
          </Link>
          <Link href="/dashboard/legal-pathways" className="transition-colors hover:text-foreground">
            Legal Pathways
          </Link>
        </nav>
        <p className="text-xs text-muted-foreground">
          &copy; {currentYear} Legal Lens. AI-assisted analysis, not legal advice.
        </p>
      </div>
    </footer>
  );
}
