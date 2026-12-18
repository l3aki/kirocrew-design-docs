---
version: alpha
name: Kiro-Crew-dashboard
description: "The Kiro Crew dashboard: a dense, calm control surface for running coding agents. Default theme is Kiro, a violet accent (#8e48ff) on a white canvas in light mode and a warm violet-black canvas (#19161d) in dark mode. Surfaces are flat and bordered, lifted by a three-step ladder (bg, bg-elevated, panel) and a 1px border rather than by shadow. Type is Space Grotesk for the UI and JetBrains Mono for code, in a small scale (14px body, 13px labels, 12px captions). Navigation lives in a floating rail card on the left and a slim glass top bar; pages sit on the canvas as bordered cards. The accent is reserved for the active item, the primary action and focus. Twenty-one themes ship, each with its own Dark and Light mode; every value is a CSS variable, never a hex in a component."

colors:
  bg: "#ffffff"
  bg-accent: "#f5f5f5"
  bg-elevated: "#ffffff"
  bg-hover: "#f0f0f0"
  card: "#ffffff"
  panel: "#fafafa"
  text: "#4a464f"
  text-strong: "#19161d"
  muted: "#5e5966"
  border: "#e4e4e7"
  border-strong: "#d4d4d8"
  primary: "#8e48ff"
  on-primary: "#ffffff"
  primary-hover: "#7a35e0"
  primary-subtle: "#f1e9ff" # code: --accent-subtle is rgba(142,72,255,.12); this is that fill flattened on the white canvas
  ok: "#008543"
  warn: "#a38a00"
  danger: "#d92544"
  info: "#285092"
  aim: "#8041e6"
  dark-bg: "#19161d"
  dark-bg-elevated: "#211d25"
  dark-bg-hover: "#28242e"
  dark-card: "#211d25"
  dark-text: "#dcdadf"
  dark-text-strong: "#f2f1f4"
  dark-muted: "#938f9b"
  dark-border: "#352f3d"
  dark-border-strong: "#4a464f"
  dark-primary-hover: "#9f63ff"
  dark-ok: "#008543"
  dark-warn: "#e0b94d"
  dark-danger: "#f94359"
  dark-info: "#6f9ae0"
  dark-aim: "#c19aff"

typography:
  heading-page:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.6px
  heading-dialog:
    fontFamily: Space Grotesk
    fontSize: 15px
    fontWeight: 700
    lineHeight: 20px
  heading-card:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: 700
    lineHeight: 24px
  heading-section:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
  body:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  body-base:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21.7px
  label:
    fontFamily: Space Grotesk
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  label-strong:
    fontFamily: Space Grotesk
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
  caption:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
  caption-sm:
    fontFamily: Space Grotesk
    fontSize: 11px
    fontWeight: 400
    lineHeight: 15px
  micro:
    fontFamily: Space Grotesk
    fontSize: 10px
    fontWeight: 500
    lineHeight: 14px
  mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
  mono-meta:
    fontFamily: JetBrains Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 16px

rounded:
  default: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  xxl: 24px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  page: 64px

components:
  button-default:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 30px
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: 30px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
  send-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.full}"
    size: 32px
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    height: 38px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 20px
  rail-card:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.muted}"
    rounded: "{rounded.xl}"
    width: 220px
  rail-card-collapsed:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.muted}"
    rounded: "{rounded.xl}"
    width: 58px
  nav-item:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.muted}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 8px 10px
  nav-item-active:
    backgroundColor: "{colors.primary-subtle}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: 8px 10px
  sessions-card:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.muted}"
    rounded: "{rounded.xl}"
    width: 260px
  session-row:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: 8px 12px 8px 14px
  top-bar:
    backgroundColor: "{colors.bg-accent}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    height: 42px
  top-bar-search:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    rounded: "{rounded.lg}"
    height: 28px
  composer:
    backgroundColor: "{colors.bg-elevated}"
    textColor: "{colors.text-strong}"
    typography: "{typography.body-base}"
    rounded: "{rounded.xl}"
  composer-chip:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.muted}"
    typography: "{typography.caption}"
    rounded: "{rounded.md}"
    height: 28px
  badge:
    backgroundColor: "{colors.bg-hover}"
    textColor: "{colors.text}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  lane:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.lg}"
    padding: 8px
  divider:
    backgroundColor: "{colors.border}"
    height: 1px
  divider-strong:
    backgroundColor: "{colors.border-strong}"
    height: 1px
  status-text-ok:
    textColor: "{colors.ok}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-warn:
    textColor: "{colors.warn}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-danger:
    textColor: "{colors.danger}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-info:
    textColor: "{colors.info}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-aim:
    textColor: "{colors.aim}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  canvas-dark:
    backgroundColor: "{colors.dark-bg}"
    textColor: "{colors.dark-text}"
    typography: "{typography.body}"
  card-dark:
    backgroundColor: "{colors.dark-card}"
    textColor: "{colors.dark-text-strong}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 20px
  rail-card-dark:
    backgroundColor: "{colors.dark-bg-elevated}"
    textColor: "{colors.dark-muted}"
    rounded: "{rounded.xl}"
  row-hover-dark:
    backgroundColor: "{colors.dark-bg-hover}"
    textColor: "{colors.dark-text}"
    rounded: "{rounded.md}"
  divider-dark:
    backgroundColor: "{colors.dark-border}"
    height: 1px
  divider-strong-dark:
    backgroundColor: "{colors.dark-border-strong}"
    height: 1px
  button-primary-hover-dark:
    backgroundColor: "{colors.dark-primary-hover}"
    rounded: "{rounded.md}"
  status-text-ok-dark:
    textColor: "{colors.dark-ok}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-warn-dark:
    textColor: "{colors.dark-warn}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-danger-dark:
    textColor: "{colors.dark-danger}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-info-dark:
    textColor: "{colors.dark-info}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
  status-text-aim-dark:
    textColor: "{colors.dark-aim}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
---

## Overview

Kiro Crew is a dashboard for people who run coding agents all day. The design goal is to stay out of the way: flat bordered surfaces, one accent, small type, and no decoration that does not carry state. Every screen is the same three parts: a **rail** on the left (navigation), a **top bar** across the top (history, search, notifications), and a **page** of bordered cards on the canvas.

**Key characteristics**
- **One accent, used for state.** `{colors.primary}` (violet `#8e48ff`) marks the active nav row, the primary button, the send button, the focus ring and links. It is never a section background.
- **Depth by borders and a three-step surface ladder**, not by shadow: `bg` (canvas), `bg-elevated` / `card` (cards, rail, sidebar), `panel` and `bg-hover` (lanes, hover). Shadows exist (`shadow-sm/md/lg`) but cards use at most `shadow-sm`.
- **Small, dense type.** Body is 14px, labels and buttons are 13px, captions 12px. Nothing is below 10px (see [Typography](#typography)).
- **Floating chrome.** The rail and the Sessions sidebar are separate rounded cards (16px radius) with an 8px margin to the window edge, not full-height strips.
- **Twenty-one themes, two modes each.** The default theme is Kiro. Components read CSS variables, so a theme or mode change never touches a component.
- **Show, don't describe.** Screens carry as little prose as the user can act without ([UI copy](#ui-copy-show-dont-describe)).

Source of truth in code: `src/styles/design-tokens.css` (shared tokens), `src/styles/theme-palettes.css` (every theme), `src/tailwind-theme.css` (Tailwind mapping), `src/components/ui.tsx` and `src/kirocrew-ui/index.ts` (shared components). This file describes them; if the two disagree, the code wins and this file is the bug.

## Colors

Values below are the default **Kiro** theme. Every token has a Dark and a Light value in each of the 21 themes (see `theme-palettes.css`); ten of them are mirrored in Figma: Kiro, Emerald, Monokai, Amber, Dracula, Nord, Catppuccin, Tokyo Night, Gruvbox, Nu Disco. Use the token, never the hex.

### Surfaces
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#ffffff` | `#19161d` | Page canvas |
| `--bg-accent` | `#f5f5f5` | `#1c1922` | Quiet band on the canvas |
| `--bg-elevated` | `#ffffff` | `#211d25` | Rail, sidebar, composer, popovers |
| `--bg-hover` | `#f0f0f0` | `#28242e` | Hover and pressed fill |
| `--card` | `#ffffff` | `#211d25` | Cards and inputs |
| `--panel` / `--panel-strong` | `#fafafa` / `#f5f5f5` | `#211d25` / `#28242e` | Lanes, grouped panels |
| `--chrome` | `rgba(255,255,255,.95)` | `rgba(25,22,29,.95)` | Top bar glass (74% in the glass strip) |

### Text and borders
| Token | Light | Dark | Use |
|---|---|---|---|
| `--text` | `#4a464f` | `#dcdadf` | Body |
| `--text-strong` | `#19161d` | `#f2f1f4` | Titles, active rows |
| `--muted` | `#5e5966` | `#938f9b` | Secondary text, idle icons |
| `--border` | `#e4e4e7` | `#352f3d` | 1px card and input borders |
| `--border-strong` | `#d4d4d8` | `#4a464f` | Hover and emphasized borders |

### Accent and status
The front matter calls the accent `primary` (the linter's name for it); in CSS and Tailwind it is `--accent` (`primary` = `--accent`, `on-primary` = `--accent-fg`, `primary-hover` = `--accent-hover`, `primary-subtle` = `--accent-subtle`).

| Token | Light | Dark | Use |
|---|---|---|---|
| `--accent` | `#8e48ff` | `#8e48ff` | Active, primary, focus |
| `--accent-hover` | `#7a35e0` | `#9f63ff` | Primary hover |
| `--accent-subtle` | `rgba(142,72,255,.12)` (`#f1e9ff` on white, as written in the front matter) | `rgba(178,127,255,.16)` | Active row fill |
| `--ok` | `#008543` | `#008543` | Success, connected |
| `--warn` | `#a38a00` | `#e0b94d` | Needs attention, queue |
| `--danger` | `#d92544` | `#f94359` | Errors, destructive |
| `--info` | `#285092` | `#6f9ae0` | Neutral information |
| `--aim` | `#8041e6` | `#c19aff` | Crew and agent-initiated work |

Each status colour has a `-subtle` tint for fills. **Text on a tint uses the derived `--ok-text`, `--danger-text`, `--warn-text` and `--info-text`** (defined in `design-tokens.css`), which darken the hue in light mode so the text clears 4.5:1. Never put the plain hue on its own tint in light mode.

Derived tokens (computed from the above, set by no theme): `--danger-ink`, `--danger-body` (ErrorNotice), `--minor-link`, `--notice-btn-border`, `--notice-ring`. Code and terminal colours (`--json-*`, `--term-*`) and diff colours (`--diff-*`) are per theme.

## Typography

- **UI face:** Space Grotesk. **Code face:** JetBrains Mono. Both come through `--font-body` and `--mono`; a theme pack may replace them, so never write a family name in a component.
- Space Grotesk has no Semi Bold: `font-semibold` renders as Bold in Figma.

| Token | Size / line | Weight | Use |
|---|---|---|---|
| `heading-page` | 24 / 32 | 700, tracking -0.025em | Page title |
| `heading-card` | 16 / 24 | 700 | Card title |
| `heading-dialog` | 15 / 20 | 700 | Dialog title |
| `heading-section` | 14 / 20 | 700 | Section title |
| `body` | 14 / 20 | 400 | Descriptions, details |
| `body-base` | 14 / 21.7 | 400 | Unclassed text (line-height 1.55) and the composer |
| `label` / `label-strong` | 13 / 20 | 400 / 500 | Labels, buttons, rail and sidebar entries |
| `caption` | 12 / 16 | 400 | Badges, captions |
| `caption-sm` | 11 / 15 | 400 | Row status lines, shortcut hints |
| `micro` | 10 / 14 | 500 | The smallest permitted text |
| `mono` | 13 / 20 | 400 | Code blocks |

**Rules:** no `text-xs` (use `text-[13px]`), no text below 10px (minimum readable is 11px), no `text-[9px]` or smaller. Details: [frontend-conventions § Typography scale](docs/frontend-conventions.md#typography-scale).

## Layout

### Shell geometry
| Part | Size | Notes |
|---|---|---|
| Rail track | 236px expanded, 74px collapsed | Track includes the card's 8px side margins |
| Rail **card** | **220px** expanded, **58px** collapsed | `bg-bg-elevated`, 1px border, `rounded-xl`, `shadow-sm` |
| Rail row | 202px / 40px wide, py-2 px-2.5, gap-2.5 | Collapsed row = icon (20px) centred between 10px paddings |
| Top bar | 42px high | Three tracks: left cluster, centre search (clamp 240-480px), right cluster |
| Search trigger | 28px high, `rounded-lg`, 13px text | Glass chip, no border |
| Sessions sidebar card | 260px | Same card recipe as the rail |
| Session row | `pl-3.5 pr-3 py-2`, `rounded-md` | 13/20 title, 11/16 status line |
| Composer | `rounded-2xl` (16px), 23px when one row | Context shelf (agent, project, model chips) sits under it |
| Chat column | 800px messages, 816px composer | Content width "Compact" (default), `CONTENT_WIDTH` in `pages/chat/ChatSettings.tsx`; Comfortable is 84% / 85%, Full 92% / 93% |
| Sessions header | 40px high plus a 2px top margin, `px-2` | `LIST_HEADER_CLS` in `components/listShell.ts` |
| Folder row | `px-3.5 py-1.5`, `gap-2`, 14px glyph, `text-sm text-muted`, 11px count | `pages/chat-sidebar/folderBlocks.tsx` |
| Follow-up chip | `px-3 py-1.5`, 1px border, 8px radius | `components/FollowUpBar.tsx` |
| Jump to bottom | 32px glass circle, 14px arrow, 40px above the follow-ups | `app-sdk/ChatScrollChrome.tsx` |
| Turn minimap | ticks 10px wide and 2.5px high, gap 6px, 8px from the left edge | `pages/chat/TurnNavigationMinimap.tsx` |
| Request pill | 28px high, `px-2.5`, 12px text, 13px glyph, glass | `components/FeedbackPill.tsx` |

Every value in this table is read from the file named beside it, not measured from a screenshot. A screenshot may be at another page zoom, so compare ratios, never pixels.

The rail card and the Sessions card share one recipe: `bg-bg-elevated border border-border rounded-xl shadow-sm` (`LIST_SHELL_CLS` in `src/components/listShell.ts`). A side panel next to the sessions card copies the same width, height, radius and structure.

### Spacing
Base unit 4px; steps used: 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 40, 48, 64. The page gutter on a narrow layout is 16px. Settings content is 720px wide, a Modal 640px, an InfoTip bubble 300px.

### Page layout
A page is a vertical stack on the canvas: page header (title 24px, one-line subtitle, actions on the right), then bordered cards. Read [page-layout](docs/page-layout.md) before changing a page, panel or header and [narrow-viewport](docs/narrow-viewport.md) for gutters, zoom and touch.

## Elevation & Depth

| Level | Treatment | Use |
|---|---|---|
| 0 | No shadow, no border | Text on the canvas |
| 1 | `--bg-elevated` or `--card` + 1px `--border` | Cards, inputs, rail, sidebar |
| 2 | Level 1 + `--shadow-sm` | Rail and sidebar cards |
| 3 | `shadow-lg` | Menus, popovers, hover tips |
| 4 | `shadow-2xl` | Dialogs and modals |
| Float | `--shadow-float` | Floating layers over the chat (dark mode adds a ring) |
| Focus | 2px `--accent` outline, 2px offset (`:focus-visible`) | Every interactive element |

The composer and the search chip use Liquid Glass (`src/components/Glass.tsx`): no border and no fill of their own, a soft `0 0 18px` shadow, `glass-hover` for the hover step.

## Shapes

`rounded` 4px (tags), `rounded-md` 8px (buttons, inputs, rows, chips), `rounded-lg` 12px (cards, search chip, composer buttons), `rounded-xl` 16px (rail, sidebar, composer, the grouped Settings box), 24px (large panels), `rounded-full` (badges, send button, avatars). In code `--radius-sm/md/lg/xl` are 6/8/12/16px.

## Components

Compose from `src/components/ui.tsx`. Apps import the same set through `src/kirocrew-ui/index.ts` (`@kirocrew/app-sdk/ui`). Never hand-roll what it already provides.

- **Buttons:** `<Btn>` (default, `primary`, `danger`), `<SendBtn>`, `<IconButton>` / `<IconButtonGroup>`.
- **Cards and headers:** `<Card>`, `<CardTitle>`, `<StatCard>`, `<PageHeader>`, `<PanelSectionHeader>`, `<EmptyState>`.
- **Forms:** `<Input>`, `<SearchInput>`, `<Toggle>`, `<Select>`, `<SegmentedControl>`; Radix-based `field`, `label`, `form`, `native-select`, `select` in `src/components/ui/`.
- **Feedback:** `<ErrorNotice>`, `<Badge>`, `<SourceBadge>`, `<Skeleton>`, `<ContentSkeleton>`, `<InfoTip>`, `progress`.
- **Overlays:** `<Modal>`, `dialog`, `dropdown-menu`, `context-menu`, `popover` (Radix wrappers in `src/components/ui/`).
- **Navigation and data:** `tabs`, `table`, `separator`, `collapsible`.
- **Settings:** `SettingsSection`, `SettingsCard`, `SettingsInput`, `SettingsToggle`, `SettingsSelect`.
- **Shell parts:** `NavItem` (`src/shell/nav/navRow.tsx`), `SessionRow` (`src/pages/chat-sidebar/SessionRow.tsx`), the composer (`src/components/ChatInput.tsx`).

A button is 30px high with `rounded-md` and a 13px label; hover steps the fill, disabled dims it.

States every control defines: default, hover, focus-visible, active/pressed, disabled. A row in a list adds selected (`bg-accent-subtle`, `text-text-strong`).

## Do's and Don'ts

These are the rules that were in `AGENTS.md`. Each is enforced by a test, by `AUTOSDE.yaml`, or by review.

### Do
- **Use design tokens for every colour:** `var(--bg)`, `var(--text)`, and the Tailwind names that map to them. Details: [theming-contract](docs/theming-contract.md) and [frontend-conventions § Styling](docs/frontend-conventions.md#styling).
- **Use `lucide-react` for icons.** Use `className="lucide-inline"` when a glyph sits inline with text. Size props are valid for standalone glyphs. Brand marks are the one exception: render the brand's official SVG as an image or `BrandGlyph`. Enforced by `AUTOSDE.yaml` (`use-lucide-icons`, `no-emoji-as-icons`); scope: [the 2026-11-18 emoji decision](../docs/decisions/2026-11-18-emoji-are-replaced-only-in-the-web-ui.md).
- **Render every error shown to the user through `ErrorNotice`.** `src/test/errorNoticeRatchet.test.ts` fails a hand-written `text-danger` line. Turn on `askAgent` wherever the hand-off cannot lose anything. Next to an unsaved draft, leave it off and name that draft in a `{/* No hand-off: … */}` comment. Inside a Radix menu, leave it off and render a sibling `ErrorNoticeMenuItem`; its `describedBy` must point to the passive notice's `id`, so the hand-off is a real menu focus stop rather than a nested button. When the agent the hand-off would open cannot run (its own credential or backend is what failed), pass `noHandoffReason="…"` instead: a reason for the reviewer, never rendered. `AUTOSDE.yaml` (`errors-use-error-notice`) checks the rest.
- **Animate with Framer Motion.**
- **Keep a persistent element one element** when it changes form or place. When a user action or a state flip minimizes, collapses, relocates or replaces something the user already has on screen, animate that one element between the two states (`layoutId` / `layout`, a landing spot the eye can follow, text that stays continuous, restore as the reverse). `prefers-reduced-motion` drops the motion, not the continuity. Loading, empty and error to content transitions are not this rule. Evidence for such a change is a recording, not a screenshot. Gated by the UX Review lane (lens 13).
- **Use `<Clickable>`** instead of `<div onClick>`, **`<Btn>` / `<SendBtn>`** instead of a raw `<button>` (`src/test/rawButtonRatchet.test.ts`), give **every icon-only button an `aria-label`**, announce streaming regions with `aria-live`, and honor the modal focus-trap contract. Full list: [frontend-conventions § Accessibility](docs/frontend-conventions.md#accessibility).
- **Use `PanelSectionHeader`** for a panel section header (`src/test/panelSectionHeaderRatchet.test.ts`).
- **Show, don't describe** ([below](#ui-copy-show-dont-describe)).

### Don't
- Don't write a hex, `rgb()` or a family name in a component.
- Don't use an emoji or a hand-rolled SVG as an icon.
- Don't hard swap two components for one persistent element (`flag ? <Chip/> : <Card/>`): the user reads it as "that vanished and something else appeared", and no label repairs it. A hard swap with no stated reason is a BLOCK in review.
- Don't use `text-xs` or any text below 10px.
- Don't hand-roll a panel section header, a raw `<button>` or a `<div onClick>`.
- Don't add a second accent colour or use the accent as a section background.

### UI copy: show, don't describe
A line of copy stays on the screen only if a user would make a real mistake without it.
- Do not add a subtitle that restates its heading or lists the controls below it, or a paragraph of explanation under a toggle.
- Do not add a line that repeats the control's state or describes internals.
- Optional detail goes into the row's `hint` (an `InfoTip`).
- Stay visible: an error and its fix, a cost, a restart, a lock, data that leaves the machine, an action that cannot be undone, and copy that a decision in `../docs/decisions/` pins.
- Ask the questions in [frontend-conventions § UI copy](docs/frontend-conventions.md#ui-copy-show-dont-describe) for every string you add. `src/i18n/uiCopyLength.test.ts` refuses a new English value over 40 words; the blocking `AUTOSDE.yaml` rule `ui-copy-shows-not-describes` and the UX Review lane (lens 2) check the rest.
- Every user-facing string goes through the i18n catalog ([i18n-catalog](docs/i18n-catalog.md)).

## Responsive Behavior

| Name | Width | Change |
|---|---|---|
| Phone | below 768px | The rail becomes a drawer opened from the top bar; the top bar keeps two controls |
| Desktop | 768px and up | Full shell; the rail can be collapsed by the user to its 58px icon card |

Touch targets are at least 24px (WCAG 2.5.8). Gutters, page zoom and touch gestures: [narrow-viewport](docs/narrow-viewport.md).

## Design source (Figma)

The design system is mirrored in Figma: [Kiro Crew Design System](https://www.figma.com/design/A5PtNx7iW2uPYLUNMMtOza/KiroCrew-Design-System). The code stays the source of truth; the file is rebuilt from it, never the other way round.

**Pages:** `00 Cover`, `01 Foundations` (tokens), `02 Components` (every real component), `03 Sessions` (the Sessions page: chat, steps, menus, running state, dark), `04 Linear Kanban` (a sample app built from the system), `99 Doc components` (helpers that draw the documentation, never real components).

**Variables:** `Color` (two modes: Light, Dark; semantic tokens alias the Theme collection), `Theme` (one mode per theme, each holding its Dark and Light values), `Spacing`, `Radius`, `Size` (heights, widths, icon sizes, opacities, shell geometry).

**Naming:** a component is named as in code (`Nav item`, `Session row`, `Composer`); variants use `State=Default|Hover|Active|Disabled`; icons are `Icon/<lucide-name>`, brand marks `Brand/<name>`. A component's description holds the classes it is built from.

**Rules for anyone editing the file**
- **Every design is the code, 1-1. Nothing is drawn from observation.** Each size, padding, gap, radius, colour, font size, line height, icon, text string and state comes from the source: the class names in the component, the tokens in `src/styles/`, the constants beside them, and the i18n catalog for every string. Read the component before you draw it and write its source file into the Figma component's description. A screenshot is only a check that the drawing is complete; never measure one (it may be at another page zoom). If a value is not in the code, ask before drawing it.
- **Every number comes from a variable:** padding, gap, radius, stroke weight, width and height, font size, line height, opacity. Bind it to a variable; if no variable fits, add one or ask, never type a raw value.
- **Colour comes from the `Color` collection**, by alias. Icons take their colour from their own vector paint, overridden per state.
- **Never use a mask.** No alpha mask plus a tint rectangle, no mask groups.
- **A background is the container frame's own fill** with its stroke, radius and effects on the same frame. Never add a separate rectangle behind content to draw a background.
- **Keep components flat:** no wrapper frame or group that adds nothing.
- **Use text styles and effect styles** for type and shadow; do not set them by hand.
- **Components first:** anything that repeats is a component. Build a new state or variant at component level and show it on one example screen only.
- **The Components page holds real components only.** A helper made to draw documentation goes on `99 Doc components`. Sample text is generic, not taken from another project.
- **Prefer what exists:** look in `02 Components` for the component that does the job (an icon-only button is `Icon button`, not a text button with its label deleted) before building one.
- **Use brand icons from the brand's own SVG** and Lucide for everything else.
- **Check light and dark, and the default theme first.** Light is the file's default mode.
- **Colour scales use 50-900 in steps of 100.** No half steps.

## Iteration Guide

1. Read the row for the area you touch in [AGENTS.md](AGENTS.md), then this file.
2. Find the shared component in `src/components/ui.tsx` before writing markup; add a variant instead of a near copy.
3. Style with tokens only; test in Kiro Light, Kiro Dark and one other theme.
4. Check keyboard focus, `aria-label` on icon buttons, and the narrow layout.
5. Cut every line of copy a user could act without.
6. When you change a token, a component or a shell dimension, update this file and the Figma file in the same change.

## Known Gaps

- Only ten of the 21 shipped themes are mirrored in Figma; the rest exist as CSS only.
- The Figma file has no frame for the Logs, System, Developer, Webhooks and Telemetry pages yet.
- Liquid Glass blur cannot be drawn exactly in Figma; glass surfaces use a flat fill and a soft shadow there.
- Space Grotesk has no Semi Bold in Figma, so `font-semibold` is drawn Bold.
- The rail's account row shows the account avatar in code and a settings glyph in Figma.

## Related documents

[frontend-conventions](docs/frontend-conventions.md) (components, accessibility, styling, animation) · [theming-contract](docs/theming-contract.md) (themes, stable class hooks) · [page-layout](docs/page-layout.md) · [narrow-viewport](docs/narrow-viewport.md) · [i18n-catalog](docs/i18n-catalog.md) · [decisions](../docs/decisions/README.md)
