'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/app/header';
import { Footer } from '@/components/app/footer';
import { PageSection } from '@/components/app/page-section';
import { SectionHeading } from '@/components/app/section-heading';
import { FeatureCard } from '@/components/app/feature-card';
import { GlassCard } from '@/components/app/glass-card';
import { StatPill } from '@/components/app/stat-pill';
import { Reveal } from '@/components/app/reveal';
import {
  ArrowRight,
  BookCopy,
  BookOpenText,
  Briefcase,
  CheckCircle2,
  FileUp,
  GraduationCap,
  KeyRound,
  Languages,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function Home() {
  const whyUsFeatures = [
    {
      icon: <Briefcase className="h-6 w-6" />,
      title: 'Calm, Structured Clarity',
      description:
        'Dense Terms of Service and contracts distilled into plain-language insights you can act on.',
      meta: 'Plain-language output',
      accent: 'primary' as const,
    },
    {
      icon: <BookCopy className="h-6 w-6" />,
      title: 'Comprehensive Coverage',
      description:
        'Paste raw text or upload multi-page PDFs—we surface liabilities, IP terms, and hidden gaps.',
      meta: 'PDF & text support',
      accent: 'secondary' as const,
    },
    {
      icon: <GraduationCap className="h-6 w-6" />,
      title: 'Indian Legal Context',
      description:
        'Tailored risk checks and startup pathways aligned with Indian compliance and DPDP Act 2023.',
      meta: 'Startup & compliance ready',
      accent: 'primary' as const,
    },
  ];

  const mainFeatures = [
    {
      title: 'AI-Powered Summary',
      description:
        'Get a clear, single-paragraph overview of any Terms of Service document without wading through legalese.',
      Icon: BookOpenText,
      meta: 'Instant overview',
      accent: 'primary' as const,
    },
    {
      title: 'Key Clause Identification',
      description:
        'Automatically locates and explains Limitation of Liability, Intellectual Property Rights, and User Conduct.',
      Icon: KeyRound,
      meta: '3 core clause groups',
      accent: 'secondary' as const,
    },
    {
      title: 'Risk & Gap Analysis',
      description:
        'Flags potential risks, ambiguous phrasing, and missing protections with a clear visual risk gauge.',
      Icon: ShieldAlert,
      meta: 'Risk meter + Q&A',
      accent: 'primary' as const,
    },
  ];

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Upload or paste',
      description: 'Drop a PDF or paste any Terms of Service document.',
      icon: <FileUp className="h-5 w-5" />,
    },
    {
      step: '02',
      title: 'Choose language',
      description: 'Select English or 7 Indian regional languages.',
      icon: <Languages className="h-5 w-5" />,
    },
    {
      step: '03',
      title: 'Get insights & ask',
      description: 'Review risk scores, clauses, and ask follow-up questions.',
      icon: <Sparkles className="h-5 w-5" />,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-foreground">
      <Header />
      <main className="flex flex-1 flex-col">
        {/* Hero Section */}
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center overflow-hidden bg-cover bg-center bg-no-repeat bg-[url('/BGMain.jpg')] dark:bg-[url('/BackDark0101.png')]">
          {/* Readable gradient scrim for WCAG AA contrast in both light & dark modes */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-background/95 via-background/85 to-background/45 dark:from-background/95 dark:via-background/80 dark:to-background/50"
          />
          <div className="container relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <Reveal delayMs={0}>
                  <StatPill
                    variant="primary"
                    icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  >
                    AI Legal Clarity for India
                  </StatPill>
                </Reveal>

                <Reveal delayMs={60}>
                  <h1 className="font-headline text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
                    Understand legal fine print with{' '}
                    <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                      calm precision
                    </span>
                    .
                  </h1>
                </Reveal>

                <Reveal delayMs={120}>
                  <p className="max-w-[60ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                    Legal Lens turns dense Terms of Service and startup compliance requirements into clear summaries, clause breakdowns, and actionable risk insights in minutes.
                  </p>
                </Reveal>

                <Reveal delayMs={180}>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Button asChild size="lg">
                      <Link href="/dashboard">
                        Get Started <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link href="#how-it-works">See how it works</Link>
                    </Button>
                  </div>
                </Reveal>

                <Reveal delayMs={240}>
                  <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Not legal advice. Your documents stay private in your account.
                  </p>
                </Reveal>
              </div>

              <div className="hidden lg:col-span-5 lg:flex lg:justify-end">
                <Reveal delayMs={140} className="w-full max-w-[440px]">
                  <GlassCard className="overflow-hidden p-3">
                    <div className="relative overflow-hidden rounded-xl bg-background/40">
                      <Image
                        src="/Important12.png"
                        alt="Legal Lens document analysis preview"
                        width={450}
                        height={500}
                        priority
                        sizes="(min-width: 1024px) 420px, 100vw"
                        className="h-auto w-full rounded-xl object-cover animate-float-slow"
                      />
                    </div>
                  </GlassCard>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Strip */}
        <PageSection id="how-it-works" className="border-y border-border/60 bg-background/60 py-12 md:py-16">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {howItWorksSteps.map((item, idx) => (
              <Reveal key={item.step} delayMs={idx * 60}>
                <GlassCard className="flex h-full items-start gap-4 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-inset ring-primary/20">
                    {item.icon}
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                      Step {item.step}
                    </p>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </PageSection>

        {/* Why Us Section */}
        <PageSection id="why-us">
          <Reveal>
            <SectionHeading
              eyebrow="Why Legal Lens"
              title="Built for high-trust document review"
              description="Every insight is grounded in the document you provide—giving founders and everyday users clarity without the jargon."
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {whyUsFeatures.map((feature, index) => (
              <Reveal key={feature.title} delayMs={index * 60}>
                <FeatureCard
                  icon={feature.icon}
                  title={feature.title}
                  description={feature.description}
                  meta={feature.meta}
                  accent={feature.accent}
                />
              </Reveal>
            ))}
          </div>
        </PageSection>

        {/* Features Section */}
        <section
          id="features"
          className="relative overflow-hidden py-16 md:py-24 bg-cover bg-center bg-no-repeat bg-[url('/ImgBG.png')] dark:bg-[url('/BackDarkPageSec01.png')]"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-background/80 backdrop-blur-[2px] dark:bg-background/85"
          />
          <div className="container relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
            <Reveal>
              <SectionHeading
                eyebrow="Core Capabilities"
                title="Simplify your legal documents"
                description="From one-paragraph summaries to Indian-law risk checks and interactive Q&A, everything lives in one calm workspace."
              />
            </Reveal>
            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
              {mainFeatures.map((feature, index) => (
                <Reveal key={feature.title} delayMs={index * 60}>
                  <FeatureCard
                    icon={<feature.Icon className="h-6 w-6" />}
                    title={feature.title}
                    description={feature.description}
                    meta={feature.meta}
                    accent={feature.accent}
                  />
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Legal Pathway Teaser Section */}
        <PageSection id="legal-pathway">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2 md:gap-12">
            <Reveal>
              <div className="space-y-5">
                <StatPill
                  variant="secondary"
                  icon={<Briefcase className="h-3.5 w-3.5" />}
                >
                  Startup Legal Pathways
                </StatPill>
                <h2 className="font-headline text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Navigate your startup&apos;s legal journey step by step
                </h2>
                <p className="max-w-[65ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
                  Describe your business type and model to receive tailored legal requirements and a staged roadmap built for Indian founders.
                </p>
                <Button asChild size="lg">
                  <Link href="/dashboard/legal-pathways">
                    Explore Legal Pathways <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </Reveal>

            <Reveal delayMs={80}>
              <GlassCard className="p-6 md:p-8">
                <h3 className="mb-5 text-lg font-semibold tracking-tight text-foreground">
                  Key stages covered
                </h3>
                <ul className="space-y-4">
                  {[
                    'Legal Requirements (Policies, Registrations, Taxation)',
                    'Foundational Stage (Incorporation, IP Protection)',
                    'Growth Stage (Hiring, Data Privacy & DPDP Compliance)',
                    'Scaling Stage (Fundraising, Governance & Expansion)',
                  ].map((stage) => (
                    <li key={stage} className="flex items-start gap-3 text-sm text-muted-foreground sm:text-base">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                      <span>{stage}</span>
                    </li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>
          </div>
        </PageSection>
      </main>
      <Footer />
    </div>
  );
}
