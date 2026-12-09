'use client';

import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Header } from '@/components/app/header';
import { GlassCard } from '@/components/app/glass-card';
import { EmptyState } from '@/components/app/empty-state';
import { StatPill } from '@/components/app/stat-pill';
import { Reveal } from '@/components/app/reveal';
import {
  getLegalPathways,
  type SuggestLegalPathwaysOutput,
  type Conversation,
} from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertCircle,
  Briefcase,
  ChevronRight,
  History,
  Info,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { useRouter } from 'next/navigation';
import { LegalPathwayQuestionArea } from '@/components/app/legal-pathway-question-area';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  onSnapshot,
  addDoc,
  collection,
  query,
  orderBy,
  getDoc,
  doc,
  serverTimestamp,
  type Timestamp,
} from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  businessType: z.string().min(1, 'Business type is required.'),
  businessDescription: z
    .string()
    .min(20, 'Please provide a more detailed description (at least 20 characters).'),
});

interface PathwayHistoryItem {
  id: string;
  businessType: string;
  businessDescription: string;
  pathway: SuggestLegalPathwaysOutput;
  createdAt: Timestamp;
}

function getStageLabel(index: number, total: number): 'Foundational' | 'Growth' | 'Scaling' {
  if (total <= 3) {
    if (index === 0) return 'Foundational';
    if (index === 1) return 'Growth';
    return 'Scaling';
  }
  const ratio = index / total;
  if (ratio < 0.34) return 'Foundational';
  if (ratio < 0.67) return 'Growth';
  return 'Scaling';
}

export default function LegalPathwaysPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [pathwayError, setPathwayError] = useState<string | null>(null);
  const [pathway, setPathway] = useState<SuggestLegalPathwaysOutput | null>(null);
  const [pathwayId, setPathwayId] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Conversation[]>([]);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [pathwayHistory, setPathwayHistory] = useState<PathwayHistoryItem[]>([]);
  const [selectedHistory, setSelectedHistory] = useState<PathwayHistoryItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        router.push('/login');
      }
    });
    return () => unsubscribe();
  }, [router]);

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'users', user.uid, 'legalPathways'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const history: PathwayHistoryItem[] = [];
        querySnapshot.forEach((docSnap) => {
          history.push({ id: docSnap.id, ...docSnap.data() } as PathwayHistoryItem);
        });
        setPathwayHistory(history);
      },
      (error) => {
        console.error('Firestore pathway history listener error:', error);
        toast({
          variant: 'destructive',
          title: 'Database Error',
          description: 'Could not load pathway history. Check Firestore rules and connection.',
        });
      }
    );
    return () => unsubscribe();
  }, [user, toast]);

  useEffect(() => {
    let unsubscribe = () => {};
    const pathwayToUse = selectedHistory ? selectedHistory.id : pathwayId;
    if (user && pathwayToUse) {
      const q = query(
        collection(db, 'users', user.uid, 'legalPathways', pathwayToUse, 'conversations'),
        orderBy('createdAt', 'asc')
      );
      unsubscribe = onSnapshot(
        q,
        (querySnapshot) => {
          const history: Conversation[] = [];
          querySnapshot.forEach((docSnap) => {
            history.push({ id: docSnap.id, ...docSnap.data() } as Conversation);
          });
          setConversationHistory(history);
        },
        (error) => {
          console.error('Firestore pathway conversation listener error:', error);
        }
      );
    }
    return () => unsubscribe();
  }, [user, pathwayId, selectedHistory]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      businessType: '',
      businessDescription: '',
    },
  });

  const descValue = form.watch('businessDescription');

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not Authenticated',
        description: 'You need to be logged in.',
      });
      return;
    }
    setIsLoading(true);
    setPathwayError(null);
    setPathway(null);
    setPathwayId(null);
    setConversationHistory([]);
    setSelectedHistory(null);
    form.reset(values);

    const result = await getLegalPathways(values.businessType, values.businessDescription);

    if (result.error) {
      setPathwayError(result.error);
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.error,
      });
    } else if (result.data) {
      setPathway(result.data);
      try {
        const pathwayRef = await addDoc(
          collection(db, 'users', user.uid, 'legalPathways'),
          {
            businessType: values.businessType,
            businessDescription: values.businessDescription,
            pathway: result.data,
            createdAt: serverTimestamp(),
          }
        );
        setPathwayId(pathwayRef.id);
      } catch (dbError) {
        console.error('Firestore pathway write error:', dbError);
        toast({
          variant: 'destructive',
          title: 'History Error',
          description: 'Could not save the legal pathway to your history.',
        });
      }
    }
    setIsLoading(false);
  };

  const handleHistoryClick = async (item: PathwayHistoryItem) => {
    if (!user) return;
    setPathway(null);
    setPathwayId(null);
    setPathwayError(null);
    setConversationHistory([]);
    setMobileDrawerOpen(false);
    form.reset({
      businessType: item.businessType,
      businessDescription: item.businessDescription,
    });

    const docRef = doc(db, 'users', user.uid, 'legalPathways', item.id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      setSelectedHistory({ id: item.id, ...data } as PathwayHistoryItem);
      toast({
        title: 'Loaded saved pathway',
        description: item.createdAt
          ? `From ${formatDistanceToNow(item.createdAt.toDate())} ago.`
          : 'Displaying saved pathway.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not find the selected pathway history.',
      });
    }
  };

  const clearSelectedHistory = () => {
    setSelectedHistory(null);
    setPathway(null);
    setPathwayId(null);
    setPathwayError(null);
    setConversationHistory([]);
    setMobileDrawerOpen(false);
    form.reset({ businessType: '', businessDescription: '' });
  };

  const currentPathway = selectedHistory ? selectedHistory.pathway : pathway;
  const currentPathwayId = selectedHistory ? selectedHistory.id : pathwayId;

  const getPathwayAsString = (p: SuggestLegalPathwaysOutput | null) => {
    if (!p) return '';
    const requirements = p.legalRequirements
      .map((req) => `Requirement: ${req.title}\n${req.description}`)
      .join('\n\n');
    const steps = p.suggestedSteps
      .map((step) => `Step ${step.step}: ${step.title}\n${step.description}`)
      .join('\n\n');
    return `Legal Requirements:\n${requirements}\n\nSuggested Steps:\n${steps}`;
  };

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return pathwayHistory;
    return pathwayHistory.filter(
      (item) =>
        item.businessType.toLowerCase().includes(q) ||
        item.businessDescription.toLowerCase().includes(q)
    );
  }, [pathwayHistory, searchQuery]);

  const stages = useMemo(() => {
    if (!currentPathway) return [];
    const total = currentPathway.suggestedSteps.length;
    const grouped: Record<'Foundational' | 'Growth' | 'Scaling', typeof currentPathway.suggestedSteps> = {
      Foundational: [],
      Growth: [],
      Scaling: [],
    };
    currentPathway.suggestedSteps.forEach((step, idx) => {
      grouped[getStageLabel(idx, total)].push(step);
    });
    return (['Foundational', 'Growth', 'Scaling'] as const)
      .map((stage) => ({ stage, steps: grouped[stage] }))
      .filter((g) => g.steps.length > 0);
  }, [currentPathway]);

  const sidebarContent = (
    <div className="flex h-full flex-col gap-4">
      <Button onClick={clearSelectedHistory} className="w-full justify-start gap-2">
        <Plus className="h-4 w-4" />
        New Pathway
      </Button>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search pathways…"
          aria-label="Search pathway history"
          className="pl-9"
        />
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <History className="h-3.5 w-3.5 text-primary" />
          Saved Pathways
        </span>
        <span className="text-xs text-muted-foreground">{filteredHistory.length}</span>
      </div>

      <ScrollArea className="flex-1 pr-1">
        {filteredHistory.length > 0 ? (
          <div className="space-y-1.5">
            {filteredHistory.map((item) => {
              const isActive = currentPathwayId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleHistoryClick(item)}
                  className={cn(
                    'w-full rounded-xl border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isActive
                      ? 'border-primary/40 bg-primary/10 text-foreground'
                      : 'border-transparent bg-background/40 text-foreground/85 hover:border-border hover:bg-background/80'
                  )}
                >
                  <p className="truncate text-sm font-medium">{item.businessType}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {item.businessDescription}
                  </p>
                  {item.createdAt && (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {formatDistanceToNow(item.createdAt.toDate())} ago
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title={searchQuery ? 'No matches' : 'No pathways yet'}
            description={
              searchQuery
                ? 'Try another search term.'
                : 'Generated startup roadmaps will appear here.'
            }
            className="py-8"
          />
        )}
      </ScrollArea>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="container mx-auto flex max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop collapsible sidebar */}
        <aside
          aria-label="Pathway history sidebar"
          className={cn(
            'hidden shrink-0 transition-[width,opacity] duration-200 ease-smooth lg:block',
            sidebarOpen ? 'w-72 opacity-100' : 'w-0 overflow-hidden opacity-0'
          )}
        >
          <GlassCard className="sticky top-20 h-[calc(100vh-6.5rem)] p-4">
            {sidebarContent}
          </GlassCard>
        </aside>

        {/* Main workspace */}
        <main className="min-w-0 flex-1 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open pathway history drawer"
                  >
                    <History className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[310px] p-4">
                  <SheetHeader className="mb-4 text-left">
                    <SheetTitle>Pathway History</SheetTitle>
                  </SheetHeader>
                  <div className="h-[calc(100vh-6rem)]">{sidebarContent}</div>
                </SheetContent>
              </Sheet>

              <Button
                variant="outline"
                size="icon"
                className="hidden lg:inline-flex"
                onClick={() => setSidebarOpen((prev) => !prev)}
                aria-label={sidebarOpen ? 'Collapse history sidebar' : 'Expand history sidebar'}
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </Button>

              <div>
                <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Startup Legal Pathways
                </h1>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Generate a staged compliance and registration roadmap tailored to India.
                </p>
              </div>
            </div>

            {selectedHistory && (
              <Button variant="outline" size="sm" onClick={clearSelectedHistory}>
                <Plus className="h-4 w-4" />
                New Pathway
              </Button>
            )}
          </div>

          {/* Form Card */}
          <GlassCard className="p-5 sm:p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="businessType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Type</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., B2B SaaS, D2C E-commerce, EdTech Marketplace"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        Specify your industry or operating model.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessDescription"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>Business Description</FormLabel>
                        <span className="text-xs text-muted-foreground">
                          {descValue.trim().length} / 20 min chars
                        </span>
                      </div>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what you sell, who your customers are, whether you collect user data, and where you operate…"
                          className="min-h-[120px] rounded-xl bg-background/80"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormDescription>
                        More detail yields more specific licensing, tax, and DPDP guidance.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" size="lg" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Legal Pathway…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Generate Legal Pathway
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </GlassCard>

          {/* Skeleton loading */}
          {isLoading && (
            <div className="space-y-5" aria-live="polite">
              <GlassCard className="space-y-3 p-6">
                <div className="skeleton-shimmer h-6 w-56" />
                <div className="skeleton-shimmer h-4 w-full" />
                <div className="skeleton-shimmer h-4 w-4/5" />
              </GlassCard>
              <GlassCard className="space-y-3 p-6">
                <div className="skeleton-shimmer h-6 w-64" />
                <div className="skeleton-shimmer h-14 w-full" />
                <div className="skeleton-shimmer h-14 w-full" />
              </GlassCard>
            </div>
          )}

          {/* Recoverable error */}
          {pathwayError && !isLoading && (
            <GlassCard className="border-destructive/40 bg-destructive/5 p-5">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Could not generate pathway
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">{pathwayError}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void form.handleSubmit(onSubmit)()}
                >
                  <RefreshCw className="h-4 w-4" />
                  Retry
                </Button>
              </div>
            </GlassCard>
          )}

          {/* Pathway Results */}
          {currentPathway && !isLoading && (
            <div className="space-y-6" aria-live="polite">
              {/* Key Legal Requirements */}
              <Reveal delayMs={0}>
                <GlassCard className="p-6">
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <h2 className="font-headline text-xl font-semibold tracking-tight text-foreground">
                      Key Legal Requirements
                    </h2>
                    <StatPill variant="primary">
                      {currentPathway.legalRequirements.length} requirements
                    </StatPill>
                  </div>
                  <ul className="space-y-3">
                    {currentPathway.legalRequirements.map((req, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-xl border border-border/60 bg-background/50 p-4"
                      >
                        <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <div className="space-y-1">
                          <h3 className="text-sm font-semibold text-foreground sm:text-base">
                            {req.title}
                          </h3>
                          <p className="max-w-[68ch] text-sm leading-relaxed text-muted-foreground">
                            {req.description}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </Reveal>

              {/* Staged Vertical Stepper */}
              <Reveal delayMs={60}>
                <GlassCard className="p-6">
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-headline text-xl font-semibold tracking-tight text-foreground">
                      Staged Legal Roadmap
                    </h2>
                    <StatPill variant="secondary">Foundational → Growth → Scaling</StatPill>
                  </div>

                  <div className="space-y-8">
                    {stages.map(({ stage, steps }) => (
                      <div key={stage} className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                            {stage} Stage
                          </h3>
                        </div>
                        <div className="relative space-y-3 border-l-2 border-border/80 pl-5">
                          <Accordion type="multiple" className="space-y-3">
                            {steps.map((step) => (
                              <AccordionItem
                                value={`step-${step.step}`}
                                key={step.step}
                                className="rounded-xl border border-border/70 bg-background/60 px-4"
                              >
                                <AccordionTrigger className="py-3.5 text-left hover:no-underline">
                                  <div className="flex items-center gap-3">
                                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                                      {step.step}
                                    </span>
                                    <span className="text-sm font-semibold text-foreground sm:text-base">
                                      {step.title}
                                    </span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="max-w-[68ch] pb-4 pl-10 text-sm leading-relaxed text-muted-foreground">
                                  {step.description}
                                </AccordionContent>
                              </AccordionItem>
                            ))}
                          </Accordion>
                        </div>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              </Reveal>

              {/* Q&A Chat */}
              {user && currentPathwayId && (
                <LegalPathwayQuestionArea
                  userId={user.uid}
                  pathwayId={currentPathwayId}
                  businessType={form.getValues('businessType')}
                  businessDescription={form.getValues('businessDescription')}
                  legalPathway={getPathwayAsString(currentPathway)}
                  conversations={conversationHistory}
                />
              )}

              {/* Compact Disclaimer */}
              <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background/60 px-4 py-3 text-xs text-muted-foreground">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p>
                  <span className="font-medium text-foreground">
                    AI-generated, not legal advice.
                  </span>{' '}
                  Consult a qualified lawyer, CA, or CS for registrations and compliance filings.
                </p>
              </div>
            </div>
          )}

          {!currentPathway && !isLoading && !pathwayError && (
            <EmptyState
              icon={<Briefcase className="h-6 w-6" />}
              title="Ready to map your startup's legal roadmap"
              description="Enter your business type and a brief description above to receive tailored registration, IP, and compliance steps."
            />
          )}
        </main>
      </div>
    </div>
  );
}
