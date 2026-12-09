# Legal Lens — AI-Powered Legal Clarity

> Demystifying complex Terms of Service documents and startup compliance in India, powered by Google Gemini AI, Genkit, Next.js 15, and Firebase.

---

## 💡 Project Overview

**Legal Lens** transforms dense legal documents into clear, structured insights and guides Indian founders through startup legal requirements.

- **Document Analyzer:** Upload a PDF or paste Terms of Service text to generate a plain-language summary, key clause breakdown, weighted risk score (`RiskMeter`), and risk/ambiguity/missing-clause analysis—in English or 7 Indian regional languages.
- **Interactive Document Q&A:** Ask follow-up questions grounded in the submitted document, with conversation history persisted per analysis in Cloud Firestore.
- **Startup Legal Pathways:** Enter a business type and description to generate key legal requirements and a staged roadmap (**Foundational → Growth → Scaling**), complete with interactive follow-up Q&A.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **AI-Powered Summary** | Single-paragraph plain-language overview of any Terms of Service |
| **Key Clause Breakdown** | Explains Limitation of Liability, Intellectual Property Rights, and User Conduct |
| **Risk & Gap Analysis** | Flags risks, ambiguous clauses, and missing clauses (including India's DPDP Act, 2023) |
| **Semicircle Risk Meter** | Animated `0–100` weighted risk gauge with Low / Medium / High severity pills |
| **Multilingual Output** | English, Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada |
| **Startup Legal Pathways** | Staged vertical roadmap (**Foundational → Growth → Scaling**) + requirements list |
| **Shared Chat Q&A (`ChatPanel`)** | Starter question chips, copy-answer button, timestamps, auto-scroll, and Enter-to-send |
| **Client-Side PDF Extraction** | Local `pdfjs-dist` worker extracts text in the browser with drag-and-drop and progress UI |
| **Real-Time History** | Collapsible sidebar (and mobile drawer) with search and date-grouped Firestore history |

---

## 🏗️ System Architecture

Legal Lens separates **AI inference** (Next.js Server Actions) from **User Data & Auth** (Firebase Client SDK + Firestore Security Rules):

```mermaid
graph TB
    subgraph Browser["🖥️ Client — Browser (Next.js App Router)"]
        UI["Pages & Reusable UI Primitives\n(Landing, Auth, Dashboard, Legal Pathways)"]
        PDF["Local pdfjs-dist Worker\n(Client-side PDF text extraction)"]
        FireAuth["Firebase Auth SDK\n(Email/Password & Google OAuth)"]
        FireDB["Firebase Firestore Client SDK\n(Writes & real-time onSnapshot listeners)"]
    end

    subgraph NextServer["⚙️ Next.js Server — AI Layer"]
        SA["Server Actions (src/app/actions.ts)\nAI-only execution + structured error handling"]
        subgraph GenkitFlows["🤖 Genkit Flows (Gemini 3.5 Flash Lite)"]
            F1["summarize-tos"]
            F2["identify-key-clauses"]
            F3["analyze-risk-gaps"]
            F4["answer-tos-questions"]
            F5["suggest-legal-pathways"]
            F6["answer-legal-pathways-questions"]
        end
    end

    subgraph Cloud["☁️ Cloud Services"]
        Gemini[("Google Gemini API\n(generativelanguage.googleapis.com)")]
        Firestore[("Cloud Firestore\n(Protected by firestore.rules)")]
        FBAuthService["Firebase Auth"]
    end

    UI -->|"Extract PDF text"| PDF
    UI -->|"Invoke Server Action"| SA
    SA -->|"Promise.all / direct flow"| GenkitFlows
    GenkitFlows -->|"Zod-validated prompt"| Gemini
    UI -->|"Save & sync analyses, pathways, chats"| FireDB
    FireDB <-->|"request.auth.uid == userId"| Firestore
    FireAuth <-->|"Auth state & profile"| FBAuthService
```

---

## 🔄 Document Analysis Flow

```mermaid
flowchart TD
    A([👤 User]) --> B[Paste Text or Drop PDF]
    B --> C[Select Output Language]
    C --> D[Submit to analyzeTos Server Action]

    D --> E{Parallel Genkit Flows\nPromise.all}
    E --> F[summarizeTermsOfService]
    E --> G[identifyKeyClauses]
    E --> H[analyzeRiskGaps]

    F --> I[Return Typed AnalysisResult]
    G --> I
    H --> I

    I --> J[Client SDK writes to Firestore\nusers/uid/history/analysisId]
    J --> K[Render RiskMeter, Summary, Clauses, Risks]
    K --> L[Interactive Q&A via ChatPanel]
    L --> M[answerQuestion Server Action]
    M --> N[Client SDK saves Q&A to\nconversations subcollection]
```

---

## 🛠️ Technology Stack

### AI & Intelligence
- **LLM:** Google Gemini (`googleai/gemini-3.5-flash-lite`, configurable via `GEMINI_MODEL`)
- **AI Orchestration:** Google Genkit `1.22.0` (`@genkit-ai/google-genai`, `@genkit-ai/next`)
- **Validation:** Zod schemas for all flow inputs/outputs and forms

### Frontend & UI
- **Framework:** Next.js `15.3.8` (App Router + Turbopack) & React `18.3.1`
- **Styling & Components:** Tailwind CSS v3 + shadcn/ui (Radix UI) + `lucide-react` + `next-themes`
- **Reusable Primitives (`src/components/app/`):** `<PageSection>`, `<GlassCard>`, `<SectionHeading>`, `<FeatureCard>`, `<EmptyState>`, `<StatPill>`, `<Reveal>`, `<ChatPanel>`
- **PDF Parsing:** `pdfjs-dist` using the bundled local worker

### Auth & Database
- **Authentication:** Firebase Auth (Email/Password + Google OAuth), saving user profile metadata to `users/{uid}`
- **Database:** Cloud Firestore (`users/{uid}/history/{analysisId}/conversations` and `users/{uid}/legalPathways/{pathwayId}/conversations`)
- **Security Rules:** [firestore.rules](firestore.rules) enforces `request.auth != null && request.auth.uid == userId`

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Firebase project with **Authentication** (Email/Password + Google) and **Cloud Firestore** enabled
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```env
# Firebase Client SDK (Public)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=...

# Google Gemini AI (Server-side only)
GOOGLE_GENAI_API_KEY=...
GEMINI_API_KEY=...
GEMINI_MODEL=googleai/gemini-3.5-flash-lite
```
> **Note:** `FIREBASE_SERVICE_ACCOUNT_KEY` is no longer required—all Firestore operations run through the authenticated Firebase Client SDK under `firestore.rules`.

### 3. Deploy Firestore Rules & Authorized Domains
1. Publish [firestore.rules](firestore.rules) in **Firebase Console → Firestore Database → Rules**.
2. Add `localhost` (and your Vercel domain in production) under **Firebase Console → Authentication → Settings → Authorized domains**.

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:9002](http://localhost:9002).

---

## 📁 Project Structure

```text
src/
├── ai/
│   ├── genkit.ts                        # Genkit + Gemini initialization (env-configurable model)
│   └── flows/
│       ├── summarize-tos.ts             # Single-paragraph ToS summary flow
│       ├── identify-key-clauses.ts      # Key clause extraction flow
│       ├── analyze-risk-gaps.ts         # Risk & gap analysis flow (Indian law / DPDP)
│       ├── answer-tos-questions.ts      # Grounded ToS Q&A flow
│       ├── suggest-legal-pathways.ts    # Startup legal roadmap flow
│       └── answer-legal-pathways-questions.ts # Pathway Q&A flow
├── app/
│   ├── actions.ts                       # AI-only Server Actions + error formatting
│   ├── globals.css                      # Theme tokens, glass-card utilities, reduced-motion
│   ├── layout.tsx                       # Root layout, Inter font, ThemeProvider
│   ├── page.tsx                         # Landing page
│   ├── login/page.tsx                   # Sign-in page
│   ├── signup/page.tsx                  # Registration page (Auth + Firestore profile)
│   └── dashboard/
│       ├── page.tsx                     # Document Analyzer + collapsible history sidebar
│       └── legal-pathways/page.tsx      # Startup Legal Pathways + staged stepper
├── components/
│   ├── app/                             # Reusable primitives + feature components
│   │   ├── analysis-display.tsx
│   │   ├── chat-panel.tsx
│   │   ├── empty-state.tsx
│   │   ├── feature-card.tsx
│   │   ├── footer.tsx
│   │   ├── glass-card.tsx
│   │   ├── header.tsx
│   │   ├── legal-pathway-question-area.tsx
│   │   ├── logo.tsx
│   │   ├── page-section.tsx
│   │   ├── question-area.tsx
│   │   ├── reveal.tsx
│   │   ├── risk-meter.tsx
│   │   ├── section-heading.tsx
│   │   └── stat-pill.tsx
│   └── ui/                              # shadcn/ui base components
├── hooks/
│   ├── use-pdf-to-text.ts               # Local pdfjs-dist worker text extraction
│   └── use-toast.ts
└── lib/
    ├── firebase.ts                      # SSR-safe Firebase client initialization
    └── utils.ts
```

---

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a detailed breakdown of the UI/UX redesign and architectural updates.
