'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { analyzeTos, type AnalysisResult, type Conversation } from '@/app/actions';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  FileText,
  FileUp,
  History,
  Languages,
  Loader2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { AnalysisDisplay } from '@/components/app/analysis-display';
import { Header } from '@/components/app/header';
import { GlassCard } from '@/components/app/glass-card';
import { EmptyState } from '@/components/app/empty-state';
import { StatPill } from '@/components/app/stat-pill';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { usePdfToText } from '@/hooks/use-pdf-to-text';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  doc,
  setDoc,
  serverTimestamp,
  onSnapshot,
  collection,
  query,
  orderBy,
  getDoc,
  type Timestamp,
} from 'firebase/firestore';
import { formatDistanceToNow, isToday, subDays } from 'date-fns';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { cn } from '@/lib/utils';

const formSchema = z.object({
  tos: z.string().min(100, {
    message: 'Terms of Service must be at least 100 characters.',
  }),
  language: z.string().min(1, 'Please select a language.'),
});

interface AnalysisHistoryItem {
  id: string;
  summary: string;
  createdAt: Timestamp;
  tos: string;
  analysis: AnalysisResult;
}

const languages = [
  { value: 'English', label: 'English' },
  { value: 'Hindi', label: 'हिंदी (Hindi)' },
  { value: 'Bengali', label: 'বাংলা (Bengali)' },
  { value: 'Tamil', label: 'தமிழ் (Tamil)' },
  { value: 'Telugu', label: 'తెలుగు (Telugu)' },
  { value: 'Marathi', label: 'मराठी (Marathi)' },
  { value: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  { value: 'Kannada', label: 'ಕನ್ನಡ (Kannada)' },
];

const ANALYSIS_STAGES = [
  'Reading document',
  'Summarizing terms',
  'Finding key clauses',
  'Assessing risk',
];

function groupHistoryByDate(items: AnalysisHistoryItem[]) {
  const sevenDaysAgo = subDays(new Date(), 7);
  const groups: { label: string; items: AnalysisHistoryItem[] }[] = [
    { label: 'Today', items: [] },
    { label: 'Previous 7 days', items: [] },
    { label: 'Earlier', items: [] },
  ];

  for (const item of items) {
    const date = item.createdAt?.toDate?.();
    if (!date || isToday(date)) {
      groups[0].items.push(item);
    } else if (date >= sevenDaysAgo) {
      groups[1].items.push(item);
    } else {
      groups[2].items.push(item);
    }
  }

  return groups.filter((g) => g.items.length > 0);
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [selectedHistory, setSelectedHistory] = useState<AnalysisHistoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [tosContent, setTosContent] = useState('');
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [conversationHistory, setConversationHistory] = useState<Conversation[]>([]);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistoryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const router = useRouter();
  const { toast } = useToast();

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
      collection(db, 'users', user.uid, 'history'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const history: AnalysisHistoryItem[] = [];
        querySnapshot.forEach((docSnap) => {
          history.push({ id: docSnap.id, ...docSnap.data() } as AnalysisHistoryItem);
        });
        setAnalysisHistory(history);
      },
      (error) => {
        console.error('Firestore history listener error:', error);
        toast({
          variant: 'destructive',
          title: 'Database Error',
          description: 'Could not load analysis history. Check Firestore rules and connection.',
        });
      }
    );
    return () => unsubscribe();
  }, [user, toast]);

  useEffect(() => {
    let unsubscribe = () => {};
    const targetId = selectedHistory?.id ?? analysisId;
    if (user && targetId) {
      const q = query(
        collection(db, 'users', user.uid, 'history', targetId, 'conversations'),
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
          console.error('Firestore conversation listener error:', error);
        }
      );
    }
    return () => unsubscribe();
  }, [user, analysisId, selectedHistory]);

  useEffect(() => {
    if (!isLoading) {
      setStageIndex(0);
      return;
    }
    const timer = setInterval(() => {
      setStageIndex((prev) => (prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev));
    }, 1600);
    return () => clearInterval(timer);
  }, [isLoading]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: { tos: '', language: 'English' },
  });

  const tosValue = form.watch('tos');
  const selectedLanguage = form.watch('language');
  const isFormValid = (tosValue?.trim().length ?? 0) >= 100 && Boolean(selectedLanguage);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Not authenticated',
        description: 'You must be logged in to analyze a document.',
      });
      return;
    }
    setIsLoading(true);
    setAnalysisError(null);
    setAnalysis(null);
    setAnalysisId(null);
    setSelectedHistory(null);
    setTosContent(values.tos);
    setConversationHistory([]);

    const result = await analyzeTos(values.tos, values.language);

    if (result.error) {
      setAnalysisError(result.error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: result.error,
      });
    } else if (result.data) {
      const newAnalysisId = doc(collection(db, 'users', user.uid, 'history')).id;
      setAnalysisId(newAnalysisId);
      setAnalysis(result.data);
      try {
        await setDoc(doc(db, 'users', user.uid, 'history', newAnalysisId), {
          tos: values.tos,
          summary: result.data.summary.summary,
          analysis: result.data,
          language: values.language,
          createdAt: serverTimestamp(),
        });
      } catch (dbError) {
        console.error('Firestore write error:', dbError);
        toast({
          variant: 'destructive',
          title: 'History Error',
          description: 'Could not save analysis to your history.',
        });
      }
    }
    setIsLoading(false);
  };

  const handleHistoryClick = async (item: AnalysisHistoryItem) => {
    if (!user) return;
    setAnalysis(null);
    setAnalysisId(null);
    setAnalysisError(null);
    setConversationHistory([]);
    setMobileDrawerOpen(false);

    const docRef = doc(db, 'users', user.uid, 'history', item.id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      setSelectedHistory({ id: item.id, ...data } as AnalysisHistoryItem);
      toast({
        title: 'Loaded past analysis',
        description: item.createdAt
          ? `From ${formatDistanceToNow(item.createdAt.toDate())} ago.`
          : 'Displaying saved analysis.',
      });
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not find the selected analysis history.',
      });
    }
  };

  const startNewAnalysis = () => {
    setSelectedHistory(null);
    setAnalysis(null);
    setAnalysisId(null);
    setAnalysisError(null);
    setConversationHistory([]);
    setMobileDrawerOpen(false);
  };

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return analysisHistory;
    return analysisHistory.filter(
      (item) =>
        item.summary?.toLowerCase().includes(q) || item.tos?.toLowerCase().includes(q)
    );
  }, [analysisHistory, searchQuery]);

  const groupedHistory = useMemo(
    () => groupHistoryByDate(filteredHistory),
    [filteredHistory]
  );

  const activeHistoryId = selectedHistory?.id ?? analysisId;

  const sidebarContent = (
    <div className="flex h-full flex-col gap-4">
      <Button onClick={startNewAnalysis} className="w-full justify-start gap-2">
        <Plus className="h-4 w-4" />
        New Analysis
      </Button>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search history…"
          aria-label="Search analysis history"
          className="pl-9"
        />
      </div>

      <div className="flex items-center justify-between px-1">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <History className="h-3.5 w-3.5 text-primary" />
          History
        </span>
        <span className="text-xs text-muted-foreground">{filteredHistory.length}</span>
      </div>

      <ScrollArea className="flex-1 pr-1">
        {groupedHistory.length > 0 ? (
          <div className="space-y-4">
            {groupedHistory.map((group) => (
              <div key={group.label} className="space-y-1.5">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const isActive = activeHistoryId === item.id;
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
                      <p className="truncate text-sm font-medium">{item.summary}</p>
                      {item.createdAt && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {formatDistanceToNow(item.createdAt.toDate())} ago
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<History className="h-5 w-5" />}
            title={searchQuery ? 'No matches' : 'No history yet'}
            description={
              searchQuery
                ? 'Try another search term.'
                : 'Your analyzed documents will appear here.'
            }
            className="py-8"
          />
        )}
      </ScrollArea>

      <GlassCard className="p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Briefcase className="h-4 w-4 text-primary" />
          Startup Legal Pathways
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Map out incorporation, IP, and DPDP compliance steps for your startup.
        </p>
        <Button asChild size="sm" variant="outline" className="mt-3 w-full">
          <Link href="/dashboard/legal-pathways">Open Pathways</Link>
        </Button>
      </GlassCard>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <div className="container mx-auto flex max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6">
        {/* Desktop collapsible sidebar */}
        <aside
          aria-label="Analysis history sidebar"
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
          {/* Workspace toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {/* Mobile Sheet trigger */}
              <Sheet open={mobileDrawerOpen} onOpenChange={setMobileDrawerOpen}>
                <SheetTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Open history drawer"
                  >
                    <History className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[310px] p-4">
                  <SheetHeader className="mb-4 text-left">
                    <SheetTitle>Document History</SheetTitle>
                  </SheetHeader>
                  <div className="h-[calc(100vh-6rem)]">{sidebarContent}</div>
                </SheetContent>
              </Sheet>

              {/* Desktop sidebar toggle */}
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
                  Document Analyzer
                </h1>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  Paste Terms of Service or upload a PDF for plain-language insights.
                </p>
              </div>
            </div>

            {selectedHistory && (
              <Button variant="outline" size="sm" onClick={startNewAnalysis}>
                <Plus className="h-4 w-4" />
                New Analysis
              </Button>
            )}
          </div>

          {/* Input card (shown when not viewing past history) */}
          {!selectedHistory && (
            <GlassCard className="p-5 sm:p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <Tabs defaultValue="paste" className="w-full">
                    <TabsList className="grid h-auto w-full max-w-sm grid-cols-2 rounded-xl p-1">
                      <TabsTrigger value="paste" className="rounded-lg py-2 text-xs sm:text-sm">
                        <FileText className="mr-2 h-4 w-4" />
                        Paste Text
                      </TabsTrigger>
                      <TabsTrigger value="upload" className="rounded-lg py-2 text-xs sm:text-sm">
                        <FileUp className="mr-2 h-4 w-4" />
                        Upload PDF
                      </TabsTrigger>
                    </TabsList>

                    <div className="mt-4">
                      <TabsContent value="paste" className="mt-0 space-y-2">
                        <div className="flex items-center justify-between">
                          <label
                            htmlFor="tos-textarea"
                            className="text-sm font-medium text-foreground"
                          >
                            Terms of Service text
                          </label>
                          <span className="text-xs text-muted-foreground">
                            {tosValue.trim().length} / 100 min chars
                          </span>
                        </div>
                        <Textarea
                          id="tos-textarea"
                          {...form.register('tos')}
                          placeholder="Paste the full Terms of Service, Privacy Policy, or contract text here…"
                          className="min-h-[180px] resize-y rounded-xl bg-background/80"
                          disabled={isLoading}
                        />
                      </TabsContent>

                      <TabsContent value="upload" className="mt-0">
                        <PdfUploader form={form} disabled={isLoading} />
                      </TabsContent>
                    </div>
                  </Tabs>

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <FormField
                      control={form.control}
                      name="language"
                      render={({ field }) => (
                        <FormItem className="w-full sm:max-w-xs">
                          <FormLabel className="flex items-center gap-2 text-sm font-medium">
                            <Languages className="h-4 w-4 text-primary" />
                            Output Language
                          </FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                            disabled={isLoading}
                          >
                            <FormControl>
                              <SelectTrigger className="h-11 rounded-xl bg-background/80">
                                <SelectValue placeholder="Select a language">
                                  {languages.find((l) => l.value === field.value)?.label ??
                                    field.value}
                                </SelectValue>
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {languages.map((lang) => (
                                <SelectItem key={lang.value} value={lang.value}>
                                  {lang.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      size="lg"
                      disabled={isLoading || !isFormValid}
                      className="w-full sm:w-auto"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          {ANALYSIS_STAGES[stageIndex]}…
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4" />
                          Analyze Document
                        </>
                      )}
                    </Button>
                  </div>

                  {form.formState.errors.tos && (tosValue?.length ?? 0) > 0 && (
                    <p className="text-xs font-medium text-destructive">
                      {form.formState.errors.tos.message}
                    </p>
                  )}
                </form>
              </Form>
            </GlassCard>
          )}

          {/* Staged progress + skeleton shimmer while analyzing */}
          {isLoading && (
            <div className="space-y-5" aria-live="polite">
              <GlassCard className="p-5">
                <div className="mb-4 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <Loader2 className="h-4 w-4 animate-spin text-primary" />
                    <span>{ANALYSIS_STAGES[stageIndex]}…</span>
                  </div>
                  <StatPill variant="primary">
                    Step {stageIndex + 1} of {ANALYSIS_STAGES.length}
                  </StatPill>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ANALYSIS_STAGES.map((stage, i) => (
                    <div
                      key={stage}
                      className={cn(
                        'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors',
                        i < stageIndex
                          ? 'border-primary/30 bg-primary/10 text-primary'
                          : i === stageIndex
                          ? 'border-secondary/40 bg-secondary/10 text-foreground'
                          : 'border-border/60 bg-background/40 text-muted-foreground'
                      )}
                    >
                      {i < stageIndex ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-current" />
                      )}
                      <span className="truncate">{stage}</span>
                    </div>
                  ))}
                </div>
              </GlassCard>

              <GlassCard className="space-y-4 p-6">
                <div className="skeleton-shimmer h-6 w-48" />
                <div className="skeleton-shimmer h-4 w-full" />
                <div className="skeleton-shimmer h-4 w-5/6" />
                <div className="skeleton-shimmer h-4 w-2/3" />
              </GlassCard>
              <GlassCard className="space-y-3 p-6">
                <div className="skeleton-shimmer h-6 w-56" />
                <div className="skeleton-shimmer h-12 w-full" />
                <div className="skeleton-shimmer h-12 w-full" />
              </GlassCard>
            </div>
          )}

          {/* Recoverable Error Banner */}
          {analysisError && !isLoading && (
            <GlassCard className="border-destructive/40 bg-destructive/5 p-5">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      Could not complete analysis
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">{analysisError}</p>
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

          {/* Live Analysis Display */}
          {analysis && user && analysisId && !isLoading && (
            <div aria-live="polite">
              <AnalysisDisplay
                analysis={analysis}
                tosDocument={tosContent}
                userId={user.uid}
                analysisId={analysisId}
                conversationHistory={conversationHistory}
              />
            </div>
          )}

          {/* Selected History Display */}
          {selectedHistory && user && !isLoading && (
            <div className="space-y-4" aria-live="polite">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatPill variant="secondary">Viewing saved analysis</StatPill>
                <Button variant="outline" size="sm" onClick={startNewAnalysis}>
                  Close History
                </Button>
              </div>
              <AnalysisDisplay
                analysis={selectedHistory.analysis}
                tosDocument={selectedHistory.tos}
                userId={user.uid}
                analysisId={selectedHistory.id}
                conversationHistory={conversationHistory}
              />
            </div>
          )}

          {/* Empty State */}
          {!analysis && !isLoading && !selectedHistory && !analysisError && (
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title="Ready to analyze your first document"
              description="Paste at least 100 characters of any Terms of Service or upload a PDF above to get a plain-language summary, clause breakdown, and risk score."
            />
          )}
        </main>
      </div>
    </div>
  );
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function PdfUploader({
  form,
  disabled,
}: {
  form: UseFormReturn<z.infer<typeof formSchema>>;
  disabled: boolean;
}) {
  const { extractText, text, isLoading, error } = usePdfToText();
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: number } | null>(
    null
  );
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFile = async (file: File) => {
    setSelectedFile({ name: file.name, size: file.size });
    await extractText(file);
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      await handleFile(file);
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      await handleFile(file);
    }
  };

  const handleClear = () => {
    setSelectedFile(null);
    form.setValue('tos', '', { shouldValidate: true });
  };

  useEffect(() => {
    if (text) {
      form.setValue('tos', text, { shouldValidate: true });
    }
  }, [text, form]);

  return (
    <div className="space-y-3">
      <label
        htmlFor="pdf-upload"
        onDragEnter={() => setIsDragOver(true)}
        onDragLeave={() => setIsDragOver(false)}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className={cn(
          'relative flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-colors duration-200',
          isDragOver
            ? 'border-primary bg-primary/10'
            : 'border-border bg-background/50 hover:border-primary/60 hover:bg-background/80'
        )}
      >
        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <FileUp className="h-6 w-6" />
        </span>
        <span className="text-sm font-semibold text-foreground">
          Drag and drop your PDF here
        </span>
        <span className="mt-1 text-xs text-muted-foreground">
          or click to browse from your device
        </span>
        <Input
          id="pdf-upload"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          disabled={disabled || isLoading}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>

      {selectedFile && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/80 px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {selectedFile.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(selectedFile.size)}
                {isLoading ? ' • Extracting text…' : text ? ' • Ready to analyze' : ''}
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleClear}
            disabled={isLoading || disabled}
            aria-label="Remove selected PDF"
            className="h-9 w-9 shrink-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      {isLoading && (
        <div className="space-y-1.5">
          <div className="skeleton-shimmer h-2 w-full rounded-full" />
          <p className="text-xs text-muted-foreground">Reading PDF pages…</p>
        </div>
      )}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
