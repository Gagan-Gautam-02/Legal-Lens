# Changelog — Legal Lens UI/UX Redesign

## Global Styles & Primitives
- **`src/app/globals.css`**: Preserved all existing color tokens untouched. Refined `.glass-card`, added `.glass-card-interactive` hover lift, `.skeleton-shimmer`, smooth theme color transitions, `scroll-behavior: smooth`, and `@media (prefers-reduced-motion: reduce)` support.
- **`tailwind.config.ts`**: Added `float-slow`, `shimmer`, and `smooth` cubic-bezier timing function (no new colors).
- **`src/app/layout.tsx`**: Unified metadata branding to **Legal Lens** and enabled smooth theme cross-fade.
- **`src/components/ui/button.tsx`**, **`input.tsx`**, **`card.tsx`**: Standardized border radii (`rounded-xl` for inputs/buttons, `rounded-2xl` for cards), 44px+ touch targets, and subtle press/hover states.
- **New primitives in `src/components/app/`**:
  - `reveal.tsx` (`<Reveal>`)
  - `page-section.tsx` (`<PageSection>`)
  - `glass-card.tsx` (`<GlassCard>`)
  - `section-heading.tsx` (`<SectionHeading>`)
  - `feature-card.tsx` (`<FeatureCard>`)
  - `empty-state.tsx` (`<EmptyState>`)
  - `stat-pill.tsx` (`<StatPill>`)
  - `chat-panel.tsx` (`<ChatPanel>`)

## Shared Header & Footer
- **`src/components/app/logo.tsx`**: Unified branding to **Legal Lens** with focus-visible ring.
- **`src/components/app/header.tsx`**: Added scroll-aware backdrop blur/border, active-route indicator, user avatar dropdown menu, and mobile `Sheet` drawer.
- **`src/components/app/footer.tsx`**: Aligned to `max-w-6xl` grid with clean navigation links and Legal Lens copy.

## Landing Page (`src/app/page.tsx`)
- Left-aligned hero with primary-to-secondary gradient accent, CTA pair, trust line, readable gradient scrims over `BGMain.jpg` / `BackDark0101.png`, and `Important12.png` framed in a glass card with slow float.
- Added 3-step **How it works** strip (`#how-it-works`).
- Updated **Why Legal Lens**, **Features** (`ImgBG.png` / `BackDarkPageSec01.png` with readable scrim), and **Legal Pathways** teaser sections using `<PageSection>`, `<SectionHeading>`, `<FeatureCard>`, and staggered `<Reveal>`.

## Auth Pages (`src/app/login/page.tsx`, `src/app/signup/page.tsx`)
- Split glass-card layout keeping `LoginImg.png` and `SignupImg.png` on desktop.
- Added password show/hide toggle (`Eye` / `EyeOff`), 44px touch targets, loading states, and accessible labels.

## Dashboard (`src/app/dashboard/page.tsx`, `analysis-display.tsx`, `risk-meter.tsx`, `question-area.tsx`)
- App-shell layout with collapsible left history sidebar (search + date grouping) and mobile `Sheet` drawer.
- Drag-and-drop PDF upload with file chip (name/size/remove) and extraction progress bar.
- Staged analysis progress indicator + skeleton shimmer cards.
- Refined semicircle SVG `RiskMeter` gauge with animated count-up score and breakdown pills.
- Sticky section jump nav, progressive reveal, and shared `ChatPanel` with starter chips, Enter-to-send, copy button, and auto-scroll.

## Legal Pathways (`src/app/dashboard/legal-pathways/page.tsx`, `legal-pathway-question-area.tsx`)
- Matching collapsible history sidebar + mobile `Sheet` drawer.
- Form with helper text and live character counter.
- Staged vertical stepper grouped into **Foundational → Growth → Scaling** stages with collapsible step cards.
- Reuses `ChatPanel` for follow-up Q&A.

## Dependencies
- No new npm dependencies added (motion and viewport reveals implemented with CSS + `IntersectionObserver` to keep bundle growth minimal).

