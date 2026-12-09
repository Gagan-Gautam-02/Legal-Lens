import Link from 'next/link';
import { Scale } from 'lucide-react';

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-center gap-2.5 rounded-xl px-1.5 py-1 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="Legal Lens homepage"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
        <Scale className="h-5 w-5" />
      </span>
      <span className="font-headline text-xl font-bold tracking-tight text-foreground">
        Legal Lens
      </span>
    </Link>
  );
}
