# Ajian Labs: Product Requirements Document and Design System

**Version:** 0.4 (content update for the existing app and website)
**Date:** 12 Dec 2026
**Owner:** Amford
**Status:** The UI has already been built in Google AI Studio and is approved. **The existing UI is the source of truth for everything visual.** This document now drives content and behavior only: what each screen says, shows and does. Part A (Sections 0–15) defines the product, flows and screens. Part B (Sections 16–28) is a fallback design reference, used only where the existing app has no answer.

---

## 0. Rules for the AI updating this app (read first, follow always)

### 0.0 Content-update mode: do not change the UI
The app you are working on already has an approved UI. Your job is to update its **content and behavior** to match this document, without changing how it looks.

**You may change:**
- Text and copy: headings, labels, button text, helper text, empty/error messages, notifications (use the exact quoted copy in this document).
- Mock data, so that it matches Section 10 (names, tracks, levels, amounts, dates, statuses).
- What a button or link does: point it at the right route, modal or state from this document, and make clickable elements that currently do nothing work.
- Business rules and states: gates, attempt limits, booking rules, empty/loading/error states, edge cases.
- Missing screens, sections or states that this document requires, **built only from components and patterns that already exist in the app**.
- **The marketing website:** replace all Cercli content with Ajian Labs content and remove or add sections exactly as mapped in Section 9.0, keeping the site's existing style.

**You must not change:**
- Layout, spacing, grid, page structure or the position of existing elements.
- Colors, fonts, font sizes, radii, shadows, icons, or any visual style.
- The design of existing components (buttons, cards, tables, nav, inputs, modals).
- Navigation structure and existing screens, unless this document explicitly requires a screen that doesn't exist yet. Never remove an existing screen or button; if one seems to have no place in this document, keep it and ask about it.

If a change in this document can only be made by changing the UI, don't make it. Ask about it (0.1) or list it under "Suggestions (not built)" (0.5).

### 0.0.1 Check the design system first
Before you change anything:
1. **Look for a design system in the existing code:** design tokens or CSS variables (colors, type, spacing, radii), a theme file or Tailwind config, and a shared component library (Button, Card, Input, Modal, Table, etc.).
2. **If a full design system exists,** use it for every addition. Do not add new tokens or components when an existing one fits.
3. **If it's missing or incomplete,** first extract one from the current UI, without changing how anything looks:
   - Collect the colors, fonts, font sizes, spacing, radii and shadows actually in use, and define them as tokens (CSS variables or theme values) with the same values.
   - Identify the repeated components and their variants and states, and make them shared, reusable components with identical output.
   - Write it down in a `DESIGN_SYSTEM.md` in the project: tokens, components, variants, states, and which screens use them.
   - Confirm the screens look exactly the same before and after.
4. **Then follow that design system** for everything you add. Where the existing UI and Part B of this document disagree, **the existing UI wins.** Use Part B only for things the existing UI has no example of (for instance, a component the app doesn't have yet), and adapt it to the app's existing tokens.
5. **Report** at the start of your work: "Design system found" (and where) or "Design system extracted" (and what you created).

### 0.0.2 Adding something new
When this document requires a screen, state or element the app doesn't have:
- Build it from existing components only, in the same layout as the most similar existing screen.
- Match existing spacing, type and colors exactly. A new screen should look like it was always there.
- Mark it with a code comment `// NEW: {screen ID} — built from {existing screen/component}`.
- List everything you added under "New screens and components" in your response.


You are building the UI for **Ajian Labs** in Google AI Studio. This document is the only source of truth. Read all of it before writing code.

### 0.1 Ask before you build
Before writing any code, read the whole document, then reply with your clarifying questions. Wait for the answers before you start.
- Ask about anything that is ambiguous, contradictory, or missing and that would change what you build: a flow you can't complete, a rule that conflicts with another, a screen whose purpose is unclear, a technical limit of your environment.
- Number the questions, group them by section (e.g. "Section 6.7 Assessments"), and for each one say what you will assume if no answer comes. Keep each question to one or two lines.
- Don't ask about things this document already answers, and don't ask about visual taste: Part B decides that.
- If you have no questions, say "No questions" and list the assumptions you'll work from.
- If a new question comes up halfway through the build, stop at a natural checkpoint and ask it then, rather than guessing. Small gaps that the gap-filling protocol (0.4) covers don't need a question.

### 0.2 Priorities, in order
When two rules pull against each other, the higher one wins.
1. **Keep the existing UI.** Never change layout or visual style (0.0).
2. **Easy to use.** A first-time user with no training can finish every key task. Every task takes as few clicks as possible (budgets in Section 8.1).
3. **Faithful to this spec.** Build what is written. Do not add features, pages, fields, or copy that are not in this document.
4. **Consistent.** One design system (the app's own, see 0.0.1), one set of components, one way of doing each thing. The same action looks and behaves the same on every screen.
5. **Calm and uncluttered.** Generous white space, one primary action per view, short copy. When in doubt, remove.

### 0.3 Build rules
1. **Every screen in Section 9 must exist and carry the right content.** Map each existing screen to its ID; build only the ones that are missing (0.0.2). Put the screen ID (e.g. `LRN-04`) as a code comment above each screen component.
2. **Routes (Section 5.3):** keep the app's existing routes. Use Section 5.3 only for screens you add. Do not invent extra top-level pages.
3. **Navigation (Section 5.2):** keep the existing navigation structure and layout. Update nav label text to match Section 5.2 where it differs. If an item in Section 5.2 is missing, or the existing nav has items Section 5.2 doesn't list, ask before adding or removing anything.
4. **Every list, table, feed and dashboard widget implements four states:** `loading`, `empty`, `error`, `populated` (Section 4.4). Screen-specific overrides are listed per screen.
5. **Use the mock data model in Section 10.** Realistic, varied sample data (names, dates, amounts). Never "Lorem ipsum", never "John Doe", never "Acme".
6. **Use the app's existing design system for every visual decision** (0.0.1). Part B is a fallback only, for patterns the app has no example of. No new hard-coded colors or sizes.
7. **Every interactive element does something.** It navigates to a defined route, opens a defined modal or drawer, or changes state as described. If an action needs a backend, simulate it with 600–1200 ms of mock latency, then show the success state.
8. **Text in quotes ("...") is exact UI copy.** Use it word for word. Text without quotes describes intent: write short, plain copy for it following Section 12.
9. **Demo role switcher:** a small pill fixed bottom-left, labeled "Demo role", that switches between Learner, Employee, Mentor, Employer and Admin. Only render it when the URL has `?demo=1`.
10. **Responsive:** design desktop first (1440 px). Every screen must also work at 1024 px and 390 px (Section 4.2).

### 0.4 When something is missing or unclear (gap-filling protocol)
This spec is detailed but cannot list every pixel. When you hit a gap:
1. **Look for the closest existing pattern in this document and reuse it.** Example: a settings page that isn't described in full uses the same form layout as `SHR-04`. A table that isn't described uses `CMP-DATA-TABLE` with the same column rules.
2. **Choose the simplest option** that lets the user finish the task: fewer fields, fewer steps, fewer choices.
3. **Never invent product features, business rules, numbers, prices, legal or financial terms, company names, testimonials, or statistics.** If a screen needs one of these and the spec doesn't give it, show a clearly marked placeholder (`{placeholder}` in the text and `data-placeholder="true"` on the element).
4. **Never add a new nav item, page, or module** to fill a gap.
5. **Record every gap you filled** in a code comment starting with `// GAP:` saying what was missing and which pattern you reused. List them all at the end of your response under the heading "Gaps I filled".

### 0.5 Suggestions are welcome, but separate
If you see a way to make the product easier or better:
- **Do not build it into the UI.** Keep the UI exactly as specified.
- **List it at the end of your response under the heading "Suggestions (not built)"**, one line each: what, why it helps, which screen. Ajian Labs will decide which to adopt.
- Suggestions must fit the existing design system and navigation. Do not suggest new visual styles.
- Section 15 holds suggestions already under consideration. Do not build those either unless told to.

### 0.6 No generic "AI-made" look or copy
These are banned everywhere, on every screen:
- **Visual:** gradients (backgrounds, buttons, text, borders), glassmorphism or blur panels, glowing or neon effects, purple/blue "AI" colors, sparkle or magic-wand icons for AI features, 3D blobs or orbs, decorative background patterns, drop shadows on cards, more than one font family, emoji used as icons, stock illustrations, oversized hero images inside the app, rainbow charts, badges on every element, cards nested inside cards.
- **Motion:** confetti, bouncing, pulsing, parallax, typewriter text effects, auto-playing carousels inside the app.
- **Copy:** "Unlock your potential", "Supercharge", "Seamless", "Revolutionize", "Elevate", "Empower", "Journey" (as a metaphor), "Level up", "Embark", "Dive in", "Let's go!", "Magic", "Effortless", "Game-changer", "Cutting-edge", any sentence that only exists to sound exciting, exclamation marks, and emoji in UI text.
- **Layout:** dashboards padded with charts nobody asked for, more than 4 stat tiles in a row, "AI insights" panels that aren't in this spec, sidebars with more than 8 top-level items.
The AI Tutor is a normal product feature. Give it the same visual treatment as everything else (Section 25.9): a plain chat, a plain outline icon (`message-circle-question`), no special colors.


---

## 1. Product overview

### 1.1 One-liner
Ajian Labs takes a person from novice to hired, and then keeps working for them after they are hired: structured training with level gates, an AI tutor and human mentors woven through every step, tests that prove skill, a certification that employers trust, a hiring board that connects certified talent to employers, and an HR hub where hired graduates receive salary and manage savings, investments, and travel.

### 1.2 The core loop
```
Discover → Onboard → Learn (levels) ⇄ AI Tutor + Mentors → Assess → Pass level gate
   → ... → Job-ready → Certified → Listed on Talent Board → Interview → Hired
   → Paid through Ajian Labs HR → Save / Invest / Plan travel → (Upskill: new track)
```

### 1.3 Example user story (from the founder)
"I want to learn product design. I'm a novice. I come to Ajian Labs, onboard, and go through classes, like Coursera, that train and test me until I pass a certain level. Throughout the course I have mentors who guide me. Sessions get booked with a mentor. Tests check my knowledge. It trains me until I'm good enough to get a job. Once I'm hired through Ajian Labs, I get paid through Ajian Labs HR and can access savings, investment, and travel opportunities."

### 1.4 Goals
| # | Goal | UX implication |
|---|------|----------------|
| G1 | Learners always know their next step | Every learner screen shows one primary "next action" |
| G2 | Human + AI support feels like one system | AI tutor can hand off to a mentor in one tap; mentors see context |
| G3 | Progress is earned and visible | Level gates, readiness score, and certificates are always visible |
| G4 | Employers trust the talent | Talent profiles show verified scores, projects, and mentor endorsements |
| G5 | Life after hire stays on the platform | HR hub is a natural graduation, not a separate product |

### 1.5 Non-goals for this phase
- Visual design and branding (comes in `DESIGN_SYSTEM.md`).
- Real payment rails, banking integrations, KYC providers, or video infrastructure (simulate them).
- Native mobile apps (responsive web only).
- Public marketplace for third-party course creators (Ajian Labs authors all tracks).

---

## 2. Glossary (use these terms consistently in UI copy)

| Term | Meaning |
|------|---------|
| **Track** | A full career path, e.g. "Product Design". Equivalent to a program. |
| **Level** | A stage within a track. Every track has 4 levels: L1 Foundations, L2 Practitioner, L3 Professional, L4 Job-Ready. |
| **Module** | A group of lessons inside a level. |
| **Lesson** | One unit of content: video, reading, interactive exercise, or live class. |
| **Level Gate** | The set of requirements that unlock the next level. |
| **AI Tutor** | The always-available AI assistant inside learning. Display name: "Tutor". |
| **Mentor** | A vetted human expert who guides learners. |
| **Primary Mentor** | The mentor assigned to a learner for their whole track. |
| **Session** | A booked live video meeting with a mentor. |
| **Session Credits** | Units a learner spends to book optional 1:1 sessions. |
| **Assessment** | Any test: Quiz, Level Exam, Project, or Mock Interview. |
| **Readiness Score** | 0–100 score showing how job-ready a learner is. |
| **Certificate** | Verifiable credential issued when a learner completes L4 and meets readiness requirements. |
| **Talent Board** | Employer-facing directory of certified, available learners. |
| **Job Post** | A role an employer publishes that learners can apply to. |
| **Ajian Labs HR** | The hub for hired graduates: Pay, Savings, Invest, Travel. Shortened in nav to "HR". |
| **Employee** | A learner who was hired through Ajian Labs and is active in Ajian Labs HR. |

---

## 3. Personas

### 3.1 Learner — "Tolu, the career switcher"
- **Who:** 24, customer support agent, curious about product design, has watched YouTube tutorials but has no portfolio.
- **Goals:** Get a structured path; know they're improving; get a real job.
- **Frustrations:** Self-paced courses with no accountability; not knowing if they're "good enough"; certificates employers ignore.
- **Context:** Mostly mobile on the commute, laptop in the evening. Limited data budget.
- **Needs from UI:** A clear "what to do next" button; short lessons; easy access to help (Tutor first, mentor when stuck); visible progress toward a job.
- **Success moment:** "Level 2 unlocked" and later "You're certified. Employers can now find you."

### 3.2 Hired Learner / Employee — "Tolu, six months later"
- Same person, now employed through Ajian Labs.
- **Goals:** Get paid on time; save toward a goal; try low-risk investing; plan a trip.
- **Needs from UI:** Payslip clarity; one-tap automatic savings; plain-language investment risk; trip planner that connects to savings.

### 3.3 Mentor — "Ifeoma, the senior designer"
- **Who:** 32, senior product designer, mentors part-time for income and impact.
- **Goals:** Help mentees efficiently; manage schedule; get paid.
- **Frustrations:** Walking into sessions without context; grading without rubrics; double bookings.
- **Needs from UI:** A daily agenda; mentee context before each session (progress, recent tutor questions, weak areas); a grading queue with rubrics; availability management; earnings view.

### 3.4 Employer — "David, the startup hiring manager"
- **Who:** 38, head of product at a 40-person startup, hiring 2 junior designers.
- **Goals:** Find vetted junior talent quickly; reduce interview load; easy payroll.
- **Frustrations:** Unverified CVs; slow screening; payroll admin.
- **Needs from UI:** Filterable talent board with verified scores; side-by-side comparison; one-click interview request; simple offer flow; optional payroll through Ajian Labs HR.

### 3.5 Admin — "Kemi, Ajian Labs operations"
- **Who:** Internal staff running curriculum, mentor quality, employer verification, and payroll operations.
- **Goals:** Keep quality high; resolve issues fast; see platform health.
- **Needs from UI:** Dashboards with key metrics; approval queues (mentors, employers, certificates); curriculum builder; user management with audit trail; payroll ops oversight.

---

## 4. Global UX conventions

### 4.1 App shell
All signed-in areas use the same shell, modeled on the cercli.com product screenshots (see Part B, Section 21):

- **Left sidebar (desktop ≥ 1024 px, 248 px wide, white, 1 px right border):**
  - Top: workspace block. Ajian Labs logo mark (24 px), area name (e.g. "Learning", "HR", "Mentor", "Employer", "Admin"), a chevron that opens the area switcher (only shown when the user has more than one area), and a collapse icon button (`aria-label="Collapse sidebar"`).
  - Middle: role nav (Section 5.2). Each item is an outline icon (18 px) + label. Groups with children expand in place and show their children indented under a thin vertical tree line. Only one group is open at a time; the group holding the current page opens automatically.
  - Bottom: "Help" item, then the user card (avatar, name, role label). Clicking the user card opens the avatar menu.
  - Collapsed state: 64 px, icons only, labels in tooltips. The choice is remembered per device.
- **Top bar (56 px, sits above the content only, not above the sidebar):** breadcrumbs on the left (e.g. "My Learning > Level 2 > Wireframing"; the last crumb is the current page and not a link). On the right: a search field with placeholder "Find anything..." and a `⌘K` key hint (clicking it or pressing `⌘K` / `Ctrl+K` opens the command palette), then the notifications bell with an unread dot, then the messages icon with an unread dot.
- **Page header (inside the content, first thing on every page):** page title (left), one line of muted meta text under it (e.g. "Level 2 of 4 · 6 modules · about 5 weeks"), and at most one primary action plus one secondary action on the right.
- **Avatar menu items:** "Profile", "Settings", "Switch to HR" (Employees only), "Switch to Learning" (only when in HR), "Log out".
- **Mobile (< 768 px):** the sidebar becomes a bottom tab bar with at most 5 items (defined per role); the rest go under "More". The top bar keeps the page title, search icon, bell and avatar.
- **Learner only:** an "Ask Tutor" button fixed bottom-right on every learning screen. It opens the Tutor drawer (`CMP-TUTOR-DRAWER`). On mobile it sits above the tab bar. It is hidden in exams and in the session room.

### 4.2 Responsive rules
| Breakpoint | Layout |
|-----------|--------|
| ≥ 1280 px | Sidebar expanded, content max-width 1200 px, optional right rail (320 px) |
| 1024–1279 px | Sidebar collapsed to icons, right rail moves below main content |
| 768–1023 px | No sidebar; hamburger opens nav drawer; single column |
| < 768 px | Bottom tab bar; single column; tables become stacked cards; modals become full-screen sheets |

### 4.3 Standard components (names to reuse across screens)
| Component ID | Description |
|-------------|-------------|
| `CMP-NEXT-ACTION` | Prominent card with one primary button telling the user their next step. |
| `CMP-PROGRESS-RING` | Circular progress, label inside (e.g. "62%"). |
| `CMP-LEVEL-STEPPER` | Horizontal 4-step indicator L1–L4 with states: locked, current, completed. |
| `CMP-GATE-CHECKLIST` | List of gate requirements, each with status icon (done / pending / failed) and a link to resolve. |
| `CMP-STAT-TILE` | Label, big number, small delta or caption. |
| `CMP-DATA-TABLE` | Sortable columns, row click opens detail, bulk select optional, pagination 20 per page. |
| `CMP-FILTER-BAR` | Search input + filter chips + "Clear all". Filters reflect in URL query params. |
| `CMP-EMPTY-STATE` | A 40 px icon tile (one outline icon), title, one-sentence body, one primary action. No illustrations. |
| `CMP-ERROR-STATE` | Title "Something went wrong", body with plain reason, "Try again" button, "Contact support" link. |
| `CMP-SKELETON` | Shimmer placeholders matching the final layout. |
| `CMP-TOAST` | Bottom-center (mobile) / bottom-right (desktop), auto-dismiss 4 s, optional "Undo". |
| `CMP-ALERT-STRIP` | One attention item at the top of a dashboard (e.g. "Kickoff session not booked"), with one button (Part B, 25.7). |
| `CMP-MODAL` | Title, body, footer with secondary (left) + primary (right) buttons. ESC and backdrop click close unless destructive or in-progress. |
| `CMP-DRAWER` | Right-side panel, 480 px desktop, full-screen mobile. |
| `CMP-CONFIRM` | Modal for destructive/irreversible actions. Primary button names the action ("Cancel session", not "OK"). |
| `CMP-AVATAR` | Image or initials; optional status dot (online / in session). |
| `CMP-BADGE` | Small label: status ("Locked", "Passed", "Verified", "Pending"). |
| `CMP-CALENDAR-PICKER` | Month view + time slot list, shows user's timezone. |
| `CMP-CHAT` | Message list + composer with attachments; used by Tutor, Messages, and session chat. |
| `CMP-VIDEO-ROOM` | Simulated video call: participant tiles, mute, camera, screen share, chat, notes, leave. |
| `CMP-RUBRIC` | Criteria rows with score selectors and comment fields. |
| `CMP-MONEY` | Amount display with currency symbol; hide/show toggle (eye icon) in HR. |
| `CMP-TUTOR-DRAWER` | AI Tutor chat in a drawer, context-aware (see 6.4). |
| `CMP-SUCCESS` | Calm milestone screen: check icon, title, one line, up to 3 stats, one button (Part B, 25.13). |
| `CMP-STEPPER-FORM` | Multi-step form with step indicator, Back / Continue, progress saved per step. |

### 4.4 Global state definitions
Every data-driven region implements:

| State | Behavior |
|-------|----------|
| **Loading** | Show `CMP-SKELETON` shaped like the content. Never a full-page spinner after the first paint. If loading exceeds 8 s, show inline "Still loading..." with "Retry". |
| **Empty** | Show `CMP-EMPTY-STATE` with a screen-specific title, body, and action (defined per screen). |
| **Error** | Show `CMP-ERROR-STATE` scoped to the failed region only; the rest of the page stays usable. |
| **Populated** | Normal content. |
| **Offline** | Global banner at top: "You're offline. Some features won't work until you reconnect." Lessons already downloaded remain playable. |
| **Permission denied** | Full-page: "You don't have access to this page" + button back to role home. |
| **Not found (404)** | Full-page: "We couldn't find that page" + button to role home. |

### 4.5 Forms
- Labels above inputs; helper text below; error text replaces helper text in error state.
- Validate on blur, re-validate on change after first error.
- Primary submit button shows inline spinner and disables while submitting.
- Unsaved changes: navigating away opens `CMP-CONFIRM` "Discard changes?" with "Keep editing" / "Discard".

### 4.6 Notifications
- In-app bell feed + email (simulated). Each notification: icon, one-line text, timestamp, deep link, read/unread.
- Catalog in Section 11.

### 4.7 Accessibility (functional, not visual)
- All actions reachable by keyboard; visible focus ring.
- All icons-only buttons have `aria-label`.
- Video lessons have captions toggle and transcript tab.
- Timers in assessments announce remaining time at 5 min and 1 min.
- Money values hidden state must be announced as "Amount hidden".

### 4.8 Time, dates, currency
- Show times in user's local timezone with abbreviation (e.g. "4:00 PM WAT").
- Relative times for < 7 days ("2 h ago"), absolute after.
- Currency is configurable per account. Mock data uses Nigerian Naira (₦) for learners/employees and allows USD ($) for employers paying internationally. (See Open Question Q3.)

---

## 5. Information architecture and navigation

### 5.1 Roles and areas
| Area | Who sees it | Entry route |
|------|-------------|-------------|
| Public site | Everyone | `/` |
| Learning app | Learner, Employee | `/app/home` |
| Ajian Labs HR | Employee only | `/hr/home` |
| Mentor workspace | Mentor | `/mentor/home` |
| Employer workspace | Employer | `/employer/home` |
| Admin console | Admin | `/admin/home` |

A user can hold multiple roles (e.g. Employee who is also a Learner on a second track). The avatar menu lists every area the user can access.

### 5.2 Navigation per role

**Public site top nav:** "Tracks", "For Employers", "Become a Mentor", "Log in", primary button "Get started".

**Learner sidebar (desktop): exact labels and order.** Kept to 7 items so the sidebar never feels crowded:
1. "Home"
2. "My Learning"
3. "Tutor"
4. "Mentors" (children: "My mentor", "Sessions", "Find a mentor")
5. "Assessments"
6. "Career" (children: "Readiness", "Certificates", "Jobs", "Applications")
7. "Messages"
— divider —
8. "HR" (only if Employee; otherwise shown with a lock icon and tooltip "Unlocks when you're hired")

The "Sessions" child opens `/app/sessions` (LRN-09). The Mentors group's own label opens `/app/mentors` (LRN-06).

Learner mobile tab bar: "Home", "Learn", "Tutor", "Mentors", "More".

**Employee HR sidebar:**
1. "HR Home"
2. "Pay"
3. "Savings"
4. "Invest"
5. "Travel"
6. "Time Off"
7. "Documents"
— divider —
8. "Back to Learning"

HR mobile tab bar: "Home", "Pay", "Savings", "Invest", "More".

**Mentor sidebar:**
1. "Today"
2. "Mentees"
3. "Schedule"
4. "Reviews" (grading queue, with count badge)
5. "Questions" (escalations from Tutor, with count badge)
6. "Earnings"
7. "Messages"
8. "Profile"

Mentor mobile tab bar: "Today", "Mentees", "Schedule", "Reviews", "More".

**Employer sidebar (grouped, like the cercli.com product sidebar):**
1. "Overview"
2. "Hiring" (children: "Talent Board", "Jobs", "Interviews", "Offers")
3. "Team" (children: "My Team", "Payroll")
4. "Messages"
5. "Company"

Employer mobile tab bar: "Overview", "Talent", "Jobs", "Interviews", "More".

**Admin sidebar:**
1. "Dashboard"
2. "Users"
3. "Curriculum"
4. "Question Bank"
5. "Mentors"
6. "Employers"
7. "Certificates"
8. "Payroll Ops"
9. "Financial Products"
10. "Moderation"
11. "Settings"

Admin is desktop-first; on mobile show a notice "The admin console works best on a larger screen" but keep it usable.

### 5.3 Route map (sitemap)

```
PUBLIC
/                              PUB-01 Landing
/tracks                        PUB-02 Track catalog
/tracks/:trackId               PUB-03 Track detail
/employers                     PUB-04 For Employers
/learn                         PUB-07 How learning works (marketing)
/hr-hub                        PUB-08 Ajian Labs HR (marketing)
/pricing                       PUB-09 Pricing
/about                         PUB-10 About
/resources                     PUB-11 Resources
/contact                       PUB-12 Contact
/mentors/apply                 PUB-05 Become a Mentor (application)
/verify/:certificateId         PUB-06 Certificate verification
/login                         AUTH-01 Log in
/signup                        AUTH-02 Sign up (role picker)
/forgot                        AUTH-03 Forgot password
/reset/:token                  AUTH-04 Reset password
/verify-email                  AUTH-05 Verify email

ONBOARDING
/onboarding/learner/:step      ONB-01..10 Learner onboarding
/onboarding/mentor/:step       ONB-M1..M4 Mentor onboarding
/onboarding/employer/:step     ONB-E1..E4 Employer onboarding

LEARNER
/app/home                      LRN-01 Learner Home
/app/learn                     LRN-02 My Learning (track overview)
/app/learn/:trackId/level/:n   LRN-03 Level detail
/app/lesson/:lessonId          LRN-04 Lesson player
/app/tutor                     LRN-05 Tutor (full page)
/app/mentors                   LRN-06 Mentors (my mentor + directory)
/app/mentors/:mentorId         LRN-07 Mentor profile
/app/book/:mentorId            LRN-08 Book a session (stepper)
/app/sessions                  LRN-09 Sessions list
/app/sessions/:sessionId       LRN-10 Session detail / pre-join
/room/:sessionId               SHR-01 Live session room (shared)
/app/assessments               LRN-11 Assessments hub
/app/assessments/:id/intro     LRN-12 Assessment intro
/app/assessments/:id/take      LRN-13 Assessment taking
/app/assessments/:id/result    LRN-14 Assessment result
/app/projects/:projectId       LRN-15 Project brief + submission
/app/gate/:trackId/:n          LRN-16 Level gate review
/app/career                    LRN-17 Career hub (readiness)
/app/career/certificates       LRN-18 Certificates
/app/career/profile            LRN-19 Talent profile editor
/app/career/jobs               LRN-20 Jobs board (learner side)
/app/career/jobs/:jobId        LRN-21 Job detail
/app/career/applications       LRN-22 My applications
/app/career/offers/:offerId    LRN-23 Offer review
/app/messages                  SHR-02 Messages (shared)
/app/notifications             SHR-03 Notifications (shared)
/app/settings                  SHR-04 Settings (shared)
/app/upgrade                   LRN-24 Plans and session credits

EMPLOYEE (HR)
/hr/home                       HR-01 HR Home
/hr/pay                        HR-02 Pay
/hr/pay/:payslipId             HR-03 Payslip detail
/hr/pay/account                HR-04 Payout account
/hr/savings                    HR-05 Savings
/hr/savings/new                HR-06 New savings goal (stepper)
/hr/savings/:goalId            HR-07 Savings goal detail
/hr/invest                     HR-08 Invest (opportunities + portfolio)
/hr/invest/:productId          HR-09 Investment product detail
/hr/invest/risk-profile        HR-10 Risk profile quiz
/hr/travel                     HR-11 Travel
/hr/travel/new                 HR-12 Plan a trip (stepper)
/hr/travel/:tripId             HR-13 Trip detail
/hr/time-off                   HR-14 Time off
/hr/documents                  HR-15 Documents
/hr/onboarding/:step           HR-16 HR activation (first-time)

MENTOR
/mentor/home                   MEN-01 Today
/mentor/mentees                MEN-02 Mentees list
/mentor/mentees/:learnerId     MEN-03 Mentee detail
/mentor/schedule               MEN-04 Schedule and availability
/mentor/sessions/:sessionId    MEN-05 Session prep + notes
/mentor/reviews                MEN-06 Review queue
/mentor/reviews/:submissionId  MEN-07 Grade submission
/mentor/questions              MEN-08 Escalated questions
/mentor/earnings               MEN-09 Earnings
/mentor/profile                MEN-10 Mentor profile editor

EMPLOYER
/employer/home                 EMP-01 Overview
/employer/talent               EMP-02 Talent Board
/employer/talent/:learnerId    EMP-03 Candidate profile
/employer/compare              EMP-04 Compare candidates
/employer/jobs                 EMP-05 Jobs list
/employer/jobs/new             EMP-06 Create job (stepper)
/employer/jobs/:jobId          EMP-07 Job pipeline
/employer/interviews           EMP-08 Interviews
/employer/offers               EMP-09 Offers list
/employer/offers/new           EMP-10 Create offer
/employer/team                 EMP-11 My Team (hired via Ajian Labs)
/employer/payroll              EMP-12 Payroll overview
/employer/payroll/run          EMP-13 Run payroll (stepper)
/employer/company              EMP-14 Company profile, members, billing

ADMIN
/admin/home                    ADM-01 Dashboard
/admin/users                   ADM-02 Users
/admin/users/:userId           ADM-03 User detail
/admin/curriculum              ADM-04 Tracks list
/admin/curriculum/:trackId     ADM-05 Track builder
/admin/questions               ADM-06 Question bank
/admin/mentors                 ADM-07 Mentor applications and roster
/admin/employers               ADM-08 Employer verification
/admin/certificates            ADM-09 Certificate approvals
/admin/payroll                 ADM-10 Payroll ops
/admin/financial-products      ADM-11 Financial products (savings, invest, travel deals)
/admin/moderation              ADM-12 Moderation and reports
/admin/settings                ADM-13 Platform settings
```

---

## 6. Modules

Each module lists: purpose, rules (business logic the UI must reflect), and the screens it owns.

### 6.1 Onboarding
**Purpose:** Get each role to their first meaningful action in under 5 minutes.

**Learner onboarding (`ONB-01..10`): a short question flow, one question per screen.**

**Skills Ajian Labs offers (tech and corporate).** Use exactly this list for the skill picker and the track catalog. Each skill is a track.

| Group | Skills (track names) | Icon (glyph) |
|-------|---------------------|--------------|
| Tech | Product Design (UI/UX) | `pen-tool` |
| Tech | Frontend Development | `code` |
| Tech | Backend Development | `server` |
| Tech | Mobile App Development | `smartphone` |
| Tech | Data Analysis | `bar-chart-3` |
| Tech | Data Science and AI | `brain` |
| Tech | Cloud and DevOps | `cloud` |
| Tech | Cybersecurity | `shield` |
| Tech | Quality Assurance (QA) Testing | `bug` |
| Corporate | Product Management | `layout-list` |
| Corporate | Project Management | `kanban-square` |
| Corporate | Business Analysis | `briefcase` |
| Corporate | Digital Marketing | `megaphone` |
| Corporate | Sales and Business Development | `handshake` |
| Corporate | Customer Success | `headphones` |
| Corporate | HR and People Operations | `users` |
| Corporate | Finance and Accounting | `calculator` |

(Final list to be confirmed: Q2. Product Design is the one fully built track for the demo; the others are catalog entries with "Coming soon" where content is missing.)

**The questions, in order:**

| Step | Question (exact copy) | Input | Options (exact copy) | Glyph per option |
|------|----------------------|-------|----------------------|------------------|
| ONB-01 | "What do you want to learn?" | Single-select tiles, grouped under two tabs "Tech" and "Corporate", plus a search field "Search skills" | The 17 skills above, and a last tile "Not sure yet" | As in the table above; "Not sure yet" uses `compass` |
| ONB-01a (only if "Not sure yet") | "Which of these sounds most like you?" | Single-select tiles | "I like building things" / "I like solving puzzles with numbers" / "I like organizing people and projects" / "I like persuading and talking to people" / "I like making things look good and work well" | `hammer` / `sigma` / `list-checks` / `message-circle` / `palette` |
| ONB-01b | "Here are 3 skills that fit you" | Single-select tiles showing the 3 suggested skills (mapping: building → Frontend, Backend, Mobile; numbers → Data Analysis, Data Science, Finance; organizing → Project Mgmt, Product Mgmt, HR; persuading → Sales, Digital Marketing, Customer Success; looks good → Product Design, Frontend, Digital Marketing) | Suggested skills + link "See all skills" (back to ONB-01) | Skill glyphs |
| ONB-02 | "How much do you already know about {skill}?" | Single-select tiles | "I'm completely new" / "I know the basics" / "I've done some real projects" / "I already work in this field" | `sprout` / `book-open` / `folder-check` / `briefcase` |
| ONB-03 | "What's your main goal?" | Single-select tiles | "Get my first job" / "Switch careers" / "Grow in my current job" / "Use it for my own business" | `target` / `repeat` / `trending-up` / `store` |
| ONB-04 | "When do you want to be job-ready?" | Single-select tiles | "In 3 months" / "In 6 months" / "In 12 months" / "No rush" | `zap` / `calendar` / `calendar-range` / `coffee` |
| ONB-05 | "How much time can you give each week?" | Single-select tiles | "2–4 hours" / "5–8 hours" / "9–15 hours" / "More than 15 hours" | `clock-2` / `clock-5` / `clock-9` / `clock-12` |
| ONB-06 | "When do you prefer to learn?" (helper: "Pick all that apply") | Multi-select tiles + "Continue" | "Mornings" / "Afternoons" / "Evenings" / "Weekends" | `sunrise` / `sun` / `moon` / `calendar-days` |
| ONB-07 | "Want to skip ahead?" (helper: "Take a 10-question check. If you score 80% or more, you can start at Level 2.") | Two tiles | "Take the check" / "Start from Level 1" | `clipboard-check` / `play` |
| ONB-08 | "Choose your mentor" | Mentor cards (3 recommended) + link "Pick for me" | Avatar, name, role at company, specialties, rating, timezone, "Match 92%" | none (avatars) |
| ONB-09 | "Book your first session with {mentor}" (helper: "30 minutes to plan your path together. Free.") | `CMP-CALENDAR-PICKER` + "Confirm" | link "Book later" | none |
| ONB-10 | "Your plan is ready" | Summary card: skill, starting level, weekly plan ("Mon, Wed, Fri evenings · about 8 h/week · Level 1 in about 5 weeks"), mentor, kickoff time | Button "Go to my dashboard" | `check` |

**Interaction rules (keep clicks low):**
- One question per screen, centered, using the app's existing stepper/onboarding layout and existing buttons.
- **Single-select questions auto-advance** 250 ms after a tile is tapped (no "Continue" click). The selected tile shows its selected state during that pause. Multi-select questions (ONB-06) use the existing primary button "Continue", disabled until one option is picked.
- "Back" (existing secondary/ghost button) on every step after the first. Answers are kept when going back.
- Progress bar at the top: "Question {n} of 7" for ONB-01 to ONB-07; ONB-08 to ONB-10 show "Almost done".
- Keyboard: number keys 1–9 pick the matching tile, Enter continues, Esc goes back.
- Each answer is saved as it's made; leaving and coming back resumes at the same question.
- Changing the skill at ONB-01 after later steps were answered clears ONB-07 to ONB-09 and shows a toast "Your mentor and placement were reset for {new skill}".
- The answers set the defaults everywhere else (weekly plan, reminder times, mentor matching, Home's next action). Nothing asked here is asked again later.
- **Entry points:** a new learner reaches ONB-01 straight after sign-up (website "Get started" or "Log in" → "Create an account"). A returning learner who didn't finish onboarding lands on their saved question after login. A learner who finished goes straight to the dashboard (LRN-01).

**Option tiles with glyph icons (`OptionTile`):**
- Built from the app's existing card/tile component, not a new style. Grid: 2 columns on mobile, 3 on tablet, 4 on desktop (ONB-01 skill grid), or a single column of wide tiles for 4-option questions on mobile.
- Each tile: glyph icon on top (or left in wide tiles) inside the app's existing icon-tile style, label below, optional one-line helper. Whole tile is clickable; it's a `button` with `role="radio"` (single-select) or `role="checkbox"` (multi-select) and `aria-checked`.
- **Interactive glyph behavior:** use the app's existing icon set; if it has none, use Lucide outline icons. Default: icon in the secondary text color. Hover/focus: the icon shifts up 2 px and takes the brand color (150 ms). Selected: tile gets the app's existing selected style (brand border plus a small check in the corner) and the icon switches to filled/solid or brand-colored. Pressed: tile scales to 0.98 for 100 ms. With `prefers-reduced-motion`, only the color changes.
- No emoji, no illustrations, no gradient icon backgrounds.

**Rules:**
- Skipping the placement check (ONB-07 "Start from Level 1") places the learner at L1.
- Plan tier (free / paid) is chosen later via `LRN-24`, never inside onboarding. Free plan: L1 only, Tutor limited to 20 messages/day, no 1:1 credits. (See Q4.)

**Mentor onboarding (`ONB-M1..M4`):** profile and expertise → upload portfolio / LinkedIn → set availability and rate → agreement and payout details. Status after submit: "Under review" until Admin approves (`ADM-07`).

**Employer onboarding (`ONB-E1..E4`):** company details → hiring needs (roles, count, timeline) → verification (business registration number, work email domain) → invite teammates (optional). Status: "Verification pending" — employer can browse Talent Board with names blurred until verified.

### 6.2 Training / Courses
**Purpose:** Coursera-style structured learning organized by tracks and levels.

**Structure:** Track → 4 Levels → Modules (3–6 per level) → Lessons (4–10 per module).

**Lesson types:**
| Type | UI |
|------|----|
| Video | Player with speed (0.75–2x), captions, transcript tab, notes tab, "Ask Tutor about this moment" (captures timestamp) |
| Reading | Article with progress bar, highlight-to-ask-Tutor |
| Exercise | Interactive task (e.g. "Identify 3 usability issues in this screen") with instant AI feedback |
| Live class | Scheduled group session with a mentor; join button 10 min before; recording available after |
| Quiz | Inline short quiz (3–5 questions), auto-graded, unlimited retries |

**Rules:**
- Lessons within a module are sequential by default; completing a lesson unlocks the next. Admin can mark modules as "open order".
- A lesson is "Complete" when: video watched ≥ 90%, reading scrolled to end, exercise submitted, quiz passed ≥ 70%.
- Downloads for offline: video lessons have a "Download" toggle (mobile).
- Learner can bookmark lessons and take timestamped notes.

### 6.3 Level Gates
**Purpose:** Learners advance only when they've proven skill.

**Gate requirements per level (default, configurable by Admin):**
| Requirement | L1 | L2 | L3 | L4 |
|-------------|----|----|----|----|
| All required lessons complete | ✓ | ✓ | ✓ | ✓ |
| Level Exam passed (≥ 70%) | ✓ | ✓ | ✓ | ✓ |
| Level Project passed (mentor-graded, ≥ "Meets expectations") | — | ✓ | ✓ | ✓ (Capstone) |
| Mentor Checkpoint Session completed | ✓ | ✓ | ✓ | ✓ |
| Mock Interview passed | — | — | — | ✓ |

**Rules:**
- `CMP-GATE-CHECKLIST` shows each item, its status, and a direct link to resolve it.
- When all items are done, the gate opens: a success screen (`CMP-SUCCESS`) titled "Level {n} complete" with three stats (lessons, exam score, project result) and one button, "Start Level {n+1}".
- Level Exam: max 3 attempts per level. Cooldown 48 h between attempts. After 3rd fail: "Let's get you unstuck" — learner must book a free Recovery Session with their mentor, after which attempts reset to 1.
- Next level content is visible as a preview (titles only) but locked with "Locked — complete Level {n} to unlock".

### 6.4 AI Tutor (woven into training)
**Purpose:** Instant help 24/7, grounded in the lesson the learner is on.

**Where it appears:**
- Floating "Ask Tutor" button on all learning screens → `CMP-TUTOR-DRAWER`.
- Inline actions: "Ask Tutor about this moment" (video), highlight text → "Ask Tutor" (reading), "Explain my mistake" (quiz/exam result).
- Full page `LRN-05` with conversation history.
- Proactive nudges: after 2 failed quiz attempts, Tutor card appears: "Want me to walk you through this?"

**Behavior:**
- Context chip at top of drawer shows what Tutor knows: e.g. "Context: L2 › Wireframing › Lesson 3 at 04:12". Learner can remove the chip.
- Suggested prompts (chips): "Explain simpler", "Give me an example", "Quiz me", "How does this apply at a job?".
- Modes: "Explain", "Practice" (Tutor asks questions and grades), "Review my work" (upload image/file for feedback).
- **Tutor never gives exam answers.** During a Level Exam the Tutor button is disabled with tooltip "Tutor is paused during exams".
- **Human handoff:** every Tutor reply has "Still stuck? Ask a mentor". This opens a modal with two options:
  - "Send this question to my mentor" — creates an escalated question with the Tutor transcript attached (learner sees a preview and can edit). Mentor answers async in `MEN-08`; learner gets a notification. Expected response time shown: "Usually replies within 24 h".
  - "Book a session" — opens booking pre-filled with the topic as the session agenda.
- Feedback: thumbs up/down per reply; down opens "What went wrong?" chips.
- Daily limit (free plan): counter "12 of 20 messages left today"; at limit, composer disabled with upgrade CTA.

### 6.5 Mentorship (woven into training)
**Purpose:** Human guidance at key moments, not just on demand.

**Session types:**
| Type | Length | Required? | Cost | When |
|------|--------|-----------|------|------|
| Kickoff | 30 min | Required once per track | Free | Start of L1 |
| Checkpoint | 30 min | Required per level gate | Free | End of each level |
| Project Review | 45 min | Optional | 1 credit | After project submission |
| 1:1 Coaching | 30 / 60 min | Optional | 1 / 2 credits | Anytime |
| Mock Interview | 60 min | Required for L4 | Free | L4 |
| Recovery | 30 min | Triggered by 3 failed exams | Free | As needed |
| Office Hours (group) | 60 min | Optional | Free | Weekly, scheduled by mentor |

**Mentor touchpoints inside training (the "woven" part):**
- Level Detail shows "Your mentor" card with next required session.
- Lessons can contain a "Mentor note" block (short tip written by the primary mentor for that lesson).
- Project submissions go to the mentor's review queue; feedback appears inline on the project page.
- Mentor can "assign" extra lessons or exercises to a mentee; these appear in the learner's Home as "Assigned by {Mentor}".
- Mentor endorsements ("Ready for hire") feed the Readiness Score.

**Rules:**
- Learner can change Primary Mentor once per level (`LRN-06` → "Change mentor", requires reason).
- Mentors see Tutor conversation summaries only if learner has enabled "Share Tutor history with my mentor" (Settings; default ON, explained in onboarding).

### 6.6 Session booking
**Rules:**
- Slots come from mentor availability, minus existing bookings, shown in learner's timezone.
- Minimum notice: 12 h. Max booking horizon: 30 days.
- Reschedule or cancel allowed up to 12 h before start. Within 12 h: cancel forfeits credit (free required sessions: counts as missed; 2 misses → warning banner).
- Mentor cancels → learner gets credit back + notification with "Pick a new time".
- No-show: if learner doesn't join within 10 min, session marked "Missed".
- Pre-session: learner can add agenda + attachments; reminders at 24 h and 15 min.
- Join button activates 10 min before start.
- After session: both rate (1–5 stars + optional comment); mentor posts session notes and action items, which appear on learner's Home as tasks.

### 6.7 Tests and assessments
**Types:**
| Type | Format | Grading | Timer | Attempts |
|------|--------|---------|-------|----------|
| Lesson Quiz | 3–5 MCQ | Auto | None | Unlimited |
| Level Exam | 20–40 mixed (MCQ, multi-select, short answer, image hotspot, ordering) | Auto + AI-assisted for short answer | 45–90 min | 3 (see 6.3) |
| Project | Brief + file/link submission | Mentor with rubric | Due date (soft) | Resubmit up to 2× |
| Mock Interview | Live session | Mentor with rubric | 60 min | 2 |

**Exam-taking rules:**
- Intro screen shows: duration, question count, passing score, attempts left, rules ("Tutor is paused", "Don't refresh", "Answers auto-save").
- Pre-check: "I'm ready" checkbox; webcam proctoring is NOT in this phase (see Q6).
- During: question navigator (grid of numbers with states: unanswered, answered, flagged), timer, "Flag for review", Previous / Next, "Submit exam".
- Auto-save each answer; on connection loss: banner "Reconnecting... your answers are saved", timer continues.
- At 0:00 auto-submit.
- Leaving the tab: count tab switches and show warning "Leaving the exam window is recorded" (logged, not blocking).
- Result: score, pass/fail, breakdown by topic, strongest/weakest topics, "Explain my mistakes" (Tutor, post-exam), next action (gate checklist or retake date).

### 6.8 Job readiness and certification
**Readiness Score (0–100):**
| Component | Weight |
|-----------|--------|
| Levels completed | 40 |
| Average exam score | 20 |
| Projects quality (rubric avg) | 20 |
| Mentor endorsement | 10 |
| Talent profile completeness | 10 |

Shown as `CMP-PROGRESS-RING` on Home and Career hub, with a "How it's calculated" popover and "Improve your score" list of specific actions.

**Readiness bands:** 0–39 "Building", 40–69 "Growing", 70–79 "Almost ready", 80–100 "Job-ready".

**Certification:** issued when L4 gate passed + Readiness ≥ 80 + Admin approval (`ADM-09`). Certificate has a unique ID, public verify page `/verify/:id`, "Share to LinkedIn", "Download PDF", "Copy link".

**Talent profile (`LRN-19`):** headline, bio, location, open-to (remote / hybrid / on-site), expected salary range, availability date, portfolio projects (auto-imported from passed projects + manual), skills (verified badge if tested), mentor endorsement quote, CV upload. Toggle "Show me on the Talent Board" (only enabled once certified; before that: "Unlocks when you're certified").

### 6.9 Hiring board (employer side + learner side)
**Employer — Talent Board:**
- Browse certified, available learners. Filters: track, readiness score range, skills, location, work mode, salary range, availability date, language.
- Card shows: avatar, name (blurred initials until employer verified), headline, track + certificate badge, readiness score, top 3 skills, location, availability, "Save" and "Request interview".
- Compare up to 3 candidates side-by-side (`EMP-04`).
- Shortlists: employer can save candidates to named shortlists.

**Employer — Jobs:** create job posts (title, level, description, skills, salary range, location, work mode, deadline, screening questions). Post publishes to learner Jobs board for certified learners in matching tracks; also auto-suggests "Top matches" from Talent Board.

**Pipeline (kanban) stages:** Applied / Suggested → Shortlisted → Interview → Offer → Hired; plus "Rejected" (hidden column, filter to show). Drag cards between stages; moving to "Rejected" asks for a reason template (sent to candidate as kind message).

**Interview flow:** "Request interview" → employer proposes 3 slots → candidate picks one or proposes another → interview session (uses `SHR-01` room or external link) → employer scorecard.

**Offer flow:** create offer (role, start date, salary, pay frequency, benefits, "Pay through Ajian Labs HR" toggle default ON) → candidate reviews in `LRN-23` → Accept / Decline / Ask a question → on Accept: candidate becomes Employee; if payroll via Ajian Labs, HR activation starts (`HR-16`).

**Learner side:** Jobs board (`LRN-20`) visible to all learners but "Apply" requires certification; uncertified learners see "Get certified to apply — you're {score} / 80" with link to Career hub.

### 6.10 Ajian Labs HR (payroll and financial hub)
**Purpose:** Hired graduates receive salary and grow their money in one place.

**Eligibility:** Employee role (hired through an offer with "Pay through Ajian Labs HR" ON). Others see HR nav item locked.

**HR activation (`HR-16`, first-time, 4 steps):** confirm personal details → identity verification (simulated upload of ID + selfie, status "Verifying" → "Verified") → add payout account (bank name, account number, account name auto-filled after lookup) → choose a starter savings rule (optional: "Save 10% of every salary", custom %, or "Not now").

**Pay:**
- Next payday card: date, expected net amount, countdown.
- Payslip list (month, gross, deductions, net, status: Paid / Processing / Scheduled / Failed).
- Payslip detail: earnings lines, deductions (tax, pension, savings auto-transfer), employer name, download PDF.
- Salary split: where net pay goes (main account X%, savings goals Y%).
- Failed payout: red banner with reason ("Account details rejected by bank") and "Update payout account".

**Savings:**
- Goals (e.g. "Emergency fund", "Relocation fund", "New laptop"): name, target amount, target date, icon (picked from a fixed set of 12 outline icons), progress bar, interest rate (if product attached), auto-save rule.
- Actions: "Add money", "Withdraw", "Edit rule", "Pause auto-save", "Close goal".
- Locked savings product option: higher rate, withdrawals blocked until maturity (confirm modal explains penalty/lock).
- Total savings tile with interest earned.

**Invest:**
- First visit: risk profile quiz (5 questions) → profile Conservative / Balanced / Growth.
- Opportunities list curated by Admin: name, provider, type (money market, treasury bills, bonds, stocks basket, real estate fund), risk level (1–5), expected return (with "not guaranteed" label), minimum amount, tenor, liquidity.
- Product detail: plain-language summary, "What could go wrong" section, fee breakdown, historical performance chart, documents.
- Invest flow: amount → source (salary wallet / savings goal) → review (fees, maturity date, risk disclosure checkbox "I understand I could lose money") → PIN/OTP confirm → success.
- Portfolio: holdings, current value, gain/loss, maturity dates, "Redeem" (with notice period info).
- Mismatch warning: if product risk > user profile, show warning modal before proceeding.

**Travel:**
- Plan a trip stepper: destination, dates, travelers, trip type (leisure / relocation / work), budget estimate (auto-suggested breakdown: flights, stay, visa, daily spend).
- Funding: link or create a savings goal for the trip; shows "You'll reach this by {date} saving ₦X/month".
- Time off: optionally submit a leave request to employer from the same flow (creates request in `HR-14`).
- Trip detail: countdown, checklist (passport, visa, tickets, accommodation, insurance) with checkboxes and file attachments, budget vs saved, partner deals (curated by Admin) with "View deal" (external link, opens confirmation "You're leaving Ajian Labs").
- Travel deals feed on Travel home.

**Time Off:** leave balance, request form (type, dates, note), status list (Pending / Approved / Declined) — approvals come from employer (`EMP-11`).

**Documents:** contract, offer letter, payslips, tax documents, certificates — list with download.

**Privacy:** all money values have hide/show toggle (eye icon in top bar of HR), persisted per device. Sensitive actions (withdraw, invest, change payout account) require PIN re-entry.

### 6.11 Employer payroll (counterpart to HR)
- My Team (`EMP-11`): list of hires via Ajian Labs, role, start date, salary, payroll status, leave requests (approve / decline).
- Payroll overview (`EMP-12`): next run date, total cost, funding status, history.
- Run payroll (`EMP-13`) stepper: select pay period → review employees and amounts (edit bonuses/deductions) → funding (wallet balance / top-up instructions) → approve → processing → done. Status per employee.
- Rules: payroll can't run if wallet balance < total; shows "Top up ₦X to continue".

### 6.12 Admin
- Dashboard: KPIs (active learners, level pass rates, avg time-to-cert, certified available, hires this month, payroll volume, mentor utilization, NPS), alerts (mentor no-shows, failed payouts, pending approvals).
- Users: search, filter by role/status, detail with activity timeline, actions (suspend, reset password, change role, impersonate in read-only "View as").
- Curriculum builder: tracks → levels → modules → lessons (drag to reorder), gate configuration, publish/draft versions.
- Question bank: questions with tags (track, level, topic, difficulty), type, preview; exam blueprints (rules like "10 easy + 15 medium + 5 hard from topics X, Y").
- Mentor applications: review queue (approve / reject / request info), roster with ratings and utilization; flag low ratings (< 3.5).
- Employer verification: queue with documents; approve/reject.
- Certificate approvals: queue of learners meeting criteria; approve issues certificate; reject requires reason.
- Payroll ops: all payroll runs, failed payouts, manual retry.
- Financial products: CRUD for savings products, investment opportunities, travel deals; each with risk level, provider, status (draft/live/paused).
- Moderation: reported messages/profiles/job posts; actions.
- Settings: plan pricing, credit prices, gate defaults, Tutor limits, feature flags.

---

## 7. Key user flows (step by step)

Each flow lists numbered steps with the screen ID in brackets. "→" means navigation.

### F1. Learner: discover to first lesson
1. Lands on Landing [PUB-01], clicks "Get started".
2. Sign up [AUTH-02]: picks "I want to learn", enters name, email, password (or "Continue with Google").
3. Verify email [AUTH-05]: enters 6-digit code. (Edge: code expired → "Send a new code".)
4. Onboarding [ONB-01..10]: taps "Product Design (UI/UX)" (auto-advances), "I'm completely new", "Get my first job", "In 6 months", "5–8 hours", picks "Evenings" + "Continue", "Start from Level 1", chooses mentor Ifeoma, books Kickoff for Thursday 7 PM, "Go to my dashboard". About 11 taps in total.
5. Learner Home [LRN-01] → next action "Start Lesson 1" → Lesson player.
6. Clicks first lesson → Lesson player [LRN-04]. Completes video → "Mark complete" auto → "Next lesson" button.

### F2. Learner: stuck in a lesson → Tutor → mentor
1. In Lesson player [LRN-04], pauses video at 04:12, clicks "Ask Tutor about this moment".
2. Tutor drawer opens with context chip; learner asks "Why is hierarchy important here?"
3. Tutor answers with example; learner taps "Still stuck? Ask a mentor".
4. Modal: picks "Send this question to my mentor", edits question, sends. Toast: "Sent to Ifeoma. Usually replies within 24 h."
5. Mentor sees it in Questions [MEN-08], replies (text or voice note) or "Suggest a session".
6. Learner gets notification → opens reply in Messages thread [SHR-02] linked to the lesson.

### F3. Learner: book a 1:1 session
1. Mentors [LRN-06] → "Book a session" on primary mentor card.
2. Booking stepper [LRN-08]: Step 1 type (1:1 Coaching 30 min, 1 credit; shows credits balance) → Step 2 date and slot → Step 3 agenda (topic, prefilled if from Tutor; attachments) → Step 4 review and "Confirm booking".
3. Success: "You're booked" with "Add to calendar" (Google/Outlook/.ics) and "View session".
4. Reminder 15 min before; "Join" active 10 min before → Session room [SHR-01].
5. After: rating modal; mentor notes appear in Session detail [LRN-10] and tasks on Home.
- Edge: 0 credits → step 1 shows "You have 0 credits" with "Buy credits" (opens credits modal from LRN-24) and free alternatives ("Office Hours", "Ask Tutor").
- Edge: slot taken while booking → on confirm: "That time was just booked. Pick another time." Return to step 2 with slot list refreshed.

### F4. Learner: take a Level Exam and pass the gate
1. Level detail [LRN-03] gate checklist shows "Level Exam — Ready to take" → click.
2. Exam intro [LRN-12] → ticks "I'm ready" → "Start exam".
3. Exam taking [LRN-13]: answers, flags 2, reviews flagged via navigator, "Submit exam" → confirm modal "Submit with 0 unanswered?" → submit.
4. Result [LRN-14]: 82%, Passed. Topic breakdown. "Back to Level 1".
5. Gate checklist now has 1 item left: "Checkpoint session with Ifeoma" → "Book now" (F3 with type pre-set to Checkpoint, free).
6. After the mentor marks the Checkpoint complete, the gate opens: success screen "Level 1 complete" → "Start Level 2".
- Fail path: 58% → "Not passed — you need 70%". Shows weakest topics with "Review lessons" links, "Practice with Tutor", next attempt date ("Retake available Sat, 14 Dec, 7:00 PM"), attempts left "2 of 3".
- 3rd fail: "Let's get you unstuck" screen → "Book Recovery Session" (free).

### F5. Learner: submit project, get reviewed
1. Project page [LRN-15]: reads brief and rubric → uploads files / pastes Figma link → "Submit for review".
2. Status "In review — Ifeoma usually reviews within 3 days".
3. Mentor grades [MEN-07] with rubric + inline comments → result.
4. Learner gets notification → project page shows rubric scores, comments, overall "Meets expectations" (pass) or "Needs revision" (resubmit with "Resubmit" button, attempts left shown).

### F6. Learner: become certified and visible to employers
1. Passes L4 gate (including Mock Interview).
2. Career hub [LRN-17] shows readiness 84 "Job-ready" and "Certification pending review".
3. Admin approves [ADM-09] → notification "You're certified in Product Design" → Certificates [LRN-18] with share actions.
4. Career hub prompts "Complete your talent profile" → Profile editor [LRN-19] → toggles "Show me on the Talent Board" → confirm modal explains what employers will see → "Go live".

### F7. Employer: find, interview, hire
1. Signs up as employer → onboarding [ONB-E1..E4] → verification pending (names blurred).
2. Admin verifies [ADM-08] → notification → full Talent Board access.
3. Talent Board [EMP-02]: filters Product Design, readiness ≥ 80, Lagos/remote → saves 3 → Compare [EMP-04].
4. "Request interview" on Tolu → modal: pick job post (or "General interest"), propose 3 slots, message → send.
5. Tolu accepts a slot (notification → [LRN-22]) → interview happens → employer fills scorecard in Interviews [EMP-08].
6. Create offer [EMP-10]: salary ₦450,000/month, start 6 Jan, "Pay through Ajian Labs HR" ON → send.
7. Tolu reviews offer [LRN-23] → "Accept offer" → confirm → success screen "Congratulations, you're hired" → "Set up Ajian Labs HR".
8. Employer sees Tolu in My Team [EMP-11]; pipeline card moves to Hired.

### F8. Employee: activate HR and get paid
1. From offer acceptance or HR nav → HR activation [HR-16] (4 steps).
2. HR Home [HR-01]: "Next payday 28 Jan — ₦412,500 expected".
3. Employer runs payroll [EMP-13] → Employee gets "You've been paid ₦412,500" → Pay [HR-02] → payslip [HR-03].
4. Auto-save rule moved 10% to "Emergency fund" → shows in Savings [HR-05].

### F9. Employee: create a savings goal
1. Savings [HR-05] → "New goal" → stepper [HR-06]: name + icon → target amount + date → product (Flexible 8% / Locked 12% for 6 months) → funding (auto-save % per payday and/or one-time deposit) → review → PIN → "Goal created".
2. Goal detail [HR-07] shows projection line "At this rate you'll reach ₦1,500,000 by Aug 2027".

### F10. Employee: invest
1. Invest [HR-08], first visit → "Take the 2-minute risk quiz" → [HR-10] → result "Balanced".
2. Browse opportunities (filtered to Balanced by default, toggle "Show all") → product detail [HR-09].
3. "Invest" → drawer: amount (min shown) → source → review with fees and risk checkbox → PIN → success "₦100,000 invested in {Product}. Matures 12 Jun 2027."
4. Portfolio tab shows holding.
- Edge: amount > balance → inline error "You have ₦62,300 available" with "Use max".
- Edge: risk higher than profile → warning modal "This is riskier than your Balanced profile" with "Go back" / "Continue anyway".

### F11. Employee: plan a trip
1. Travel [HR-11] → "Plan a trip" → [HR-12]: destination (Zanzibar), dates, 2 travelers, leisure → budget auto-estimate ₦1,200,000 (editable lines) → funding (create goal "Zanzibar trip", ₦200,000/month) → time off (request 5 days from employer) → review → "Create trip".
2. Trip detail [HR-13]: countdown, checklist, budget vs saved, deals.
3. Employer approves leave in My Team [EMP-11] → trip shows "Time off approved".

### F12. Mentor: daily workflow
1. Today [MEN-01]: agenda (3 sessions), review queue (2), questions (4).
2. Clicks next session → Session prep [MEN-05]: mentee summary, progress, Tutor topics they struggled with, agenda → "Join" → room [SHR-01].
3. After session: writes notes, adds action items, marks "Checkpoint complete" (if checkpoint) → learner's gate updates.
4. Reviews [MEN-06] → grade project [MEN-07].
5. Questions [MEN-08] → answers escalations.

### F13. Admin: approve a mentor
1. Mentors [ADM-07] → Applications tab → opens application drawer: profile, portfolio, references → "Approve" (choose tracks they can mentor) or "Reject" (reason) or "Request more info" (message).
2. Approved mentor gets notification and can set availability.

---

## 8. Cross-cutting interaction rules

1. **One primary button per view.** Secondary actions use secondary/ghost buttons or the overflow menu (⋯).
2. **Destructive actions** (cancel session, withdraw money, close goal, reject candidate, delete) always use `CMP-CONFIRM`.
3. **Undo** for reversible quick actions (archive message, remove from shortlist, mark notification read) via toast "Undo" (4 s).
4. **Optimistic UI** for likes, saves, bookmarks, checkboxes; roll back with error toast on failure.
5. **Deep links** from every notification and email open the exact screen/state.
6. **Search (⌘K)** searches lessons, mentors, sessions, jobs, candidates (employer), users (admin), and navigation commands ("Go to Savings").
7. **Empty first-time states teach** the feature in one sentence and offer one action.
8. **Milestones** (level complete, certified, hired, goal reached) use `CMP-SUCCESS`: a calm, centered screen with a check icon, a title, one line of detail and one button. No confetti, no animation beyond a 200 ms fade. Shown once.
9. **Money input:** numeric keypad on mobile, thousands separators as user types, currency prefix fixed.
10. **Timezones:** any scheduling UI shows "Times shown in {TZ}" with a "Change" link.

---

### 8.1 Click budgets (maximum clicks/taps from the starting point)
Count every click, tap or key submit. If your build needs more, simplify it.

| Task | Start | Max clicks |
|------|-------|-----------|
| Resume the current lesson | Learner Home | 1 |
| Ask the Tutor about the current lesson | Lesson player | 1 to open, then type |
| Send a Tutor question to the mentor | Tutor reply | 3 (Still stuck → Send to my mentor → Send) |
| Book a required session (Kickoff/Checkpoint) | Home next-action or gate checklist | 3 (Book → pick slot → Confirm; type and topic are pre-filled) |
| Book an optional 1:1 | Mentors | 5 |
| Join a session | Home, within 10 min of start | 1 |
| Start a Level Exam | Gate checklist | 3 (Take exam → I'm ready → Start) |
| Submit a project | Project page | 2 after files are attached |
| Apply to a job (certified) | Job detail | 2 (Apply → Submit) when there are no screening questions |
| Accept an offer | Offer notification | 3 |
| See latest payslip | HR Home | 1 |
| Add money to a savings goal | HR Home | 4 (Add to savings → pick goal → amount → Confirm with PIN) |
| Request time off | HR Home | 3 + date entry |
| Request an interview with a candidate | Talent Board | 3 (Request interview → pick slots → Send) |
| Move a candidate to the next stage | Job pipeline | 1 drag or 2 clicks (overflow → Move to) |
| Run payroll | Payroll overview | 4 (Run payroll → Continue → Approve → Confirm) when nothing needs editing |
| Grade a submission | Mentor Today | 1 to open + rubric + 1 to submit |
| Approve a mentor / employer / certificate | Admin queue | 2 |

**Ease-of-use rules that make these budgets possible:**
1. Pre-fill everything the system already knows (mentor, session type, topic from the Tutor, salary from the offer, payout account).
2. Default to the most common choice and let the user change it, rather than asking.
3. Put the next step where the user already is (Home next-action, gate checklist buttons, notification deep links).
4. Use inline actions on list rows and cards instead of sending users to a detail page for simple actions.
5. Never ask for the same information twice in a flow.
6. Steppers have at most 5 steps; optional steps say "Skip" and are skippable.
7. Remember the last choice (filters, view mode, sidebar state, preferred session length).
8. Coursera-style learning patterns to follow: a clear "Resume" button, lesson list always visible beside content, progress shown as a simple bar with "X of Y complete", short lessons (5–15 min), a quiz at the end of each module.


## 9. Screen-by-screen inventory

Format for each screen:
- **ID / Route / Roles**
- **Purpose**
- **Layout** (regions top to bottom / left to right)
- **Components**
- **Interactions**
- **States** (only what differs from global defaults in 4.4)
- **Edge cases**

### 9.0 Marketing website: replace the content, keep the style

The marketing website already exists in AI Studio. It's a close copy of cercli.com. **Keep its style exactly:** layout, section order where kept, fonts, colors, spacing, animations, the rotating headline word, the avatar stack, the browser-frame screenshots, the card grids, the carousels, the rounded pill buttons. Change only the content, following the mapping below.

**Rules for the website:**
1. **Remove every trace of Cercli:** the name, logo, "Orin" and "Cera" agent names, customer logos, testimonials, G2 rating, office addresses (New York, San Francisco, Dubai), app download badges, and all HR/payroll/recruitment messaging aimed at Gulf/MENA companies (WPS, gratuity, GCC, UAE/KSA, EOR, Emirates ID, crypto payroll, expense receipts).
2. **Replace** each kept section's content with the Ajian Labs content below. Use the exact quoted copy. Where copy isn't given, write short, plain lines that follow Section 12 and the banned-words list in Section 0.6.
3. **Remove** sections marked "Remove". Don't leave empty space where they were.
4. **Add** sections marked "Add", built from the site's existing section styles (name which existing section you copied the style from in a `// NEW:` comment).
5. **No invented proof.** No fake testimonials, logos, ratings, user counts or salary statistics. Where the design needs them, keep the section's structure, fill it with placeholders marked `data-placeholder="true"`, and hide it (`hidden` attribute) until real content exists.
6. **Product screenshots** inside browser frames must be screenshots of the real Ajian Labs app screens named below, not Cercli's images.
7. All "Book a demo" buttons become "Get started" (learners) or "Hire talent" (employer pages), as mapped. "Log in" stays and goes to `/login` (AUTH-01). After login: learners who haven't finished onboarding go to their saved onboarding question; everyone else goes to their dashboard.

#### 9.0.1 Top navigation
| Cercli item | Ajian Labs item | Dropdown items / target |
|-------------|-----------------|------------------------|
| "Recruitment" (dropdown) | "Learn" (dropdown) | "All skills" → `/tracks` · "How learning works" → `/learn` · "AI Tutor and mentors" → `/learn#support` · "Tests and certification" → `/learn#certification` |
| "People" (dropdown) | "Hire" (dropdown) | "Hire certified talent" → `/employers` · "How hiring works" → `/employers#how` · "Post a job" → `/signup?role=employer` |
| "Payroll" (dropdown) | "Ajian Labs HR" (dropdown) | "Get paid" → `/hr-hub#pay` · "Save" → `/hr-hub#save` · "Invest" → `/hr-hub#invest` · "Plan travel" → `/hr-hub#travel` |
| "Pricing" | "Pricing" | `/pricing` |
| "Resources" (dropdown) | "Resources" (dropdown) | "Guides" → `/resources` · "Become a mentor" → `/mentors/apply` · "Verify a certificate" → `/verify` |
| "About" | "About" | `/about` |
| "Log in" | "Log in" | `/login` |
| "Book a demo" (yellow) | "Get started" (yellow) | `/signup` |

Keep the dropdown panel style the site already has. Each dropdown item gets a glyph icon and a one-line description in the same style the site uses.

#### 9.0.2 Home page (`/`, PUB-01)
| # | Cercli section | Action | Ajian Labs content |
|---|---------------|--------|--------------------|
| 1 | Hero: "The AI People Platform that handles [rotating word]", avatar stack, "Book a demo", G2 rating | Replace | Headline: "Learn [rotating word] and get hired". Rotating words: "product design", "data analysis", "project management", "cybersecurity", "digital marketing", "cloud engineering". Avatar stack = 3 mentor photos (mock). Button "Get started" → `/signup`. Under the button, replace the G2 rating with a small text link "I'm hiring" → `/employers`. |
| 2 | Browser frame with the recruiting pipeline screenshot | Replace | Screenshot of Learner Home (LRN-01) showing the next-action card, level progress and upcoming mentor session. |
| 3 | Customer logo marquee | Replace | Same marquee style, scrolling the skill names with their glyph icons: the 17 skills from Section 6.1. No company logos. |
| 4 | "Meet the agents" / "AI agents that clock in and get it done" with the draggable agent carousel (Orin, Cera) | Replace | Eyebrow chip "Your support". Title "Help at every step, from AI and from people". Subtitle "An AI Tutor answers you instantly inside every lesson. Real mentors guide you through every level." Carousel items (keep the same interactive style): "Tutor" (AI, available 24/7), "Mentor" (your human guide), "Reviewer" (mentors who grade your projects). |
| 5 | Feature row: "Find your best candidates before you finish your coffee" + 3 checklist rows + "Get to know Orin" | Replace | Title "Stuck at midnight? Ask the Tutor." Text "The Tutor knows which lesson you're on and explains it in plain words, with examples." Checklist: "Explains any lesson, at any time" / "Quizzes you until it sticks" / "Hands you to your mentor when you need a person". Button "See how learning works" → `/learn`. Screenshot: Tutor drawer open on a lesson (LRN-04). |
| 6 | Second agent feature row ("Screens every CV…", "Answers 'how many leave days…'", "Get to know Cera") | Replace | Title "A mentor who knows your progress". Text "Book sessions in a few clicks. Your mentor sees where you're stuck before you even join." Checklist: "Required check-ins at every level" / "Project reviews with clear feedback" / "Mock interviews before you apply". Button "Meet our mentors" → `/learn#support`. Screenshot: mentor booking (LRN-08). |
| 7 | "The platform — One [avatars] platform built for both sides of the team" + ATS and HRIS screenshots | Replace | Eyebrow "The platform". Title "One platform for learners and the teams that hire them". Subtitle "Training, certification and hiring, built to talk to each other. A learner becomes a hire in just a few clicks." Left screenshot: Level detail with gate checklist (LRN-03). Right screenshot: Employer Talent Board (EMP-02). Captions: "For learners" / "For employers". |
| 8 | "Recruiting hands a person to HR. HR hands a person their first day…" statement | Replace | "Training hands a person to an employer. The employer hands them a payslip. On Ajian Labs, that's not a handoff. It's the same record, continuing." |
| 9 | "Cercli Connect makes sure your people data shows up where the work already happens" + integration icons | Replace | Title "After you're hired, Ajian Labs HR keeps working for you". Replace integration icons with 4 glyph tiles in the same layout: "Get paid" (`wallet`), "Save" (`piggy-bank`), "Invest" (`line-chart`), "Plan travel" (`plane`). Button "Explore Ajian Labs HR" → `/hr-hub`. |
| 10 | "Need a specific tool?" | Replace | Title "Looking for a specific skill?" Grid of skill cards (glyph, skill name, "Tech" or "Corporate" tag, link "View skill" → `/tracks/:id`), 8 shown + "See all skills" → `/tracks`. |
| 11 | Testimonials carousel | Keep structure, hide | Placeholder slides marked `data-placeholder="true"`, section hidden until real learner/employer quotes exist. |
| 12 | "Two ways in, pick yours: recruiting or HR. We'll take you straight there." + two cards | Replace | "Two ways in. Pick yours: learn or hire." Card 1 "I want to learn" → `/signup?role=learner`. Card 2 "I want to hire" → `/signup?role=employer`. Small link under the cards: "Want to mentor? Apply here" → `/mentors/apply`. |
| 13 | "Tell us about your setup…" contact form | Replace | "Not sure where to start? Tell us your goal and we'll suggest a skill." Fields: "Full name", "Email", "What do you do today?", "What do you want to do next?". Button "Get my suggestion". Success message: "Thanks. We'll email you a suggested skill within 1 business day." |
| — | Add | Add | FAQ section (style: reuse the site's accordion if it has one, otherwise the pricing page's "How our pricing works" style). Questions: "Do I need experience to start?", "How long does it take?", "Who are the mentors?", "How do tests and certification work?", "How do I get hired?", "What is Ajian Labs HR?", "How much does it cost?". Answers come from Part A Sections 6.2–6.10; prices as placeholders (Q4). |
| 14 | Footer: Cercli logo, link columns, office addresses, "Download now" app badges | Replace | Ajian Labs logo. Columns: "Learn" (All skills, How learning works, Pricing), "Hire" (Hire talent, How hiring works, Post a job), "Ajian Labs HR" (Get paid, Save, Invest, Plan travel), "Company" (About, Resources, Become a mentor, Contact). Remove office addresses and app badges. Bottom row: "© 2026 Ajian Labs", "Privacy", "Terms". Address and social links as placeholders. |

#### 9.0.3 Other pages
| Cercli page | Ajian Labs page | Content |
|-------------|-----------------|---------|
| `/recruitment/` ("Hire faster with AI ATS software built for scale") | `/employers` (PUB-04) | Hero "Hire job-ready talent, verified by mentors" + "Hire talent" button → `/signup?role=employer`. Sections (reuse the page's existing sections in order): how hiring works (Browse the Talent Board → Interview → Send an offer → Pay through Ajian Labs HR), what you see on every candidate (exam scores, graded projects, mentor endorsement, certificate), pipeline screenshot (EMP-07), payroll section ("Pay your hires through Ajian Labs HR", screenshot EMP-12), CTA. Remove all AI-sourcing claims ("900M+ profiles", outreach automation). |
| `/hris/` ("People ops, all in one calm system") | `/learn` (new marketing page "How learning works") | Hero "Learn a skill the structured way". Sections: 4 levels with gates (use the page's feature-card grid), lessons like a short course (video, reading, exercises, live classes), `#support` AI Tutor and mentors, `#certification` tests, projects, readiness score and certificate (screenshot LRN-17), CTA "Get started". |
| `/payroll/` ("Compliant Gulf payroll, without the guesswork") | `/hr-hub` (new marketing page "Ajian Labs HR") | Hero "Get paid, save and plan, in one place", subtitle "For people hired through Ajian Labs." Buttons "Get started" and "See how it works". "One platform, three ways to pay your team" cards → "Pay, save and invest from one place": cards "Get paid" (payslips and payday tracking), "Save" (goals with automatic saving from each salary), "Invest" (curated, plain-language opportunities). "WPS and gratuity, handled for you" row → "Your salary, handled" with checklist "Payslips you can understand" / "Automatic saving on payday" / "Time off and documents in one place". The 5-tab feature section (multi-currency, expenses, reports, tax, workflows) → 5 tabs: "Pay", "Savings", "Invest", "Travel", "Time off", each with one line and a screenshot (HR-02, HR-05, HR-08, HR-11, HR-14). The gratuity calculator (UAE/KSA toggle, salary, dates, "Calculate") → **savings goal calculator** in the same component: toggle "Monthly amount" / "Target date", fields "Goal amount (₦)", "Monthly saving (₦)" or "Target date", result "You'll reach ₦{goal} in {n} months", small print "This is an estimate, not financial advice.", button "Calculate". "Regulations shift…" statement → "Investment products are offered by licensed partners. Returns aren't guaranteed." Testimonials → hidden placeholders. |
| `/pricing/` ("Pricing shaped around your team…") | `/pricing` | Two sections in the page's existing style: "For learners" (Free / Standard / Pro plans with features from LRN-24; prices are placeholders, Q4) and "For employers" (summary + "Talk to us" button). Keep "How our pricing works" section style with Ajian Labs answers. |
| `/about-us/` ("We amplify the people behind every great organisation") | `/about` | Mission: "We train people for real jobs, and stay with them after they're hired." Story and team sections kept as placeholders; no invented names, photos or numbers. |
| `/resources/` ("Everything we know about hiring, HR, and payroll") | `/resources` | "Guides for learners and employers". Search field "Search guides...". Categories: "Careers", "Skills", "Hiring", "Money". Article cards as placeholders. |
| `/contact-us/` (Book a demo form) | `/contact` | "Talk to us" form for employers and partners: name, work email, company, "What do you need?" (select: "Hire talent", "Train my team", "Partner with us", "Something else"), message. Button "Send". |

Pages not in this mapping (case studies, legal pages, integrations, careers, etc.): if they exist, keep only Privacy and Terms (placeholder text) and remove the rest from navigation. Ask before deleting any page file.

### 9.1 Public and Auth

#### PUB-01 Landing — `/` — All
- **Purpose:** Explain the path from novice to hired and convert to sign-up.
- **Layout:** Follow Section 9.0.2 exactly (existing site style, Ajian Labs content). Summary of the intent: Top nav → Hero (headline, subheadline, "Get started" primary, "I'm hiring" secondary) → "How it works" 5-step strip (Learn, Get mentored, Prove it, Get certified, Get hired & paid) → Featured tracks (carousel of track cards) → "Human mentors + AI Tutor" split section → Employer section ("Hire certified talent", button "For Employers") → "Life after hire" (HR hub teaser: Pay, Save, Invest, Travel) → FAQ accordion → Footer. Do not invent testimonials, customer logos or ratings. Leave a commented-out testimonials section for real quotes later.
- **Interactions:** "Get started" → `/signup`; track card → `/tracks/:id`; "I'm hiring" → `/employers`; FAQ items expand one at a time.
- **States:** Featured tracks loading → 3 skeleton cards; error → hide section.
- **Edge cases:** Logged-in user visiting `/` → nav shows "Go to dashboard" instead of "Log in".

#### PUB-02 Track catalog — `/tracks` — All
- **Layout:** Title "Explore tracks" → `CMP-FILTER-BAR` (search, tabs "All" / "Tech" / "Corporate", duration, level of entry) showing the 17 skills from Section 6.1 → grid of track cards.
- **Track card:** cover image placeholder, track name, one-line outcome ("Become a junior product designer"), duration ("6 months · 8 h/week"), job outcome stat (placeholder value, marked `data-placeholder="true"` until real data exists, e.g. "{x}% hired within 6 months"), mentors count, "View track".
- **States:** Empty search → "No tracks match '{query}'" + "Clear filters".

#### PUB-03 Track detail — `/tracks/:trackId` — All
- **Layout:** Hero (name, outcome, duration, price, "Start this track") → Level overview (L1–L4 accordion with modules list) → Skills you'll learn (chips) → Mentors for this track (avatars, rating) → Sample job roles + salary ranges → Employers hiring from this track (logo row) → FAQ → sticky bottom bar on mobile with "Start this track".
- **Interactions:** "Start this track" → `/signup?track=:id` (or onboarding step 2 if logged in).
- **Edge cases:** Track in "Coming soon" status → button "Join waitlist" → email capture modal.

#### PUB-04 For Employers — `/employers`
- **Layout:** Hero ("Hire job-ready talent, verified by mentors") → how hiring works (Browse, Interview, Hire, Pay) → talent stats → payroll benefits → pricing summary → "Create employer account".

#### PUB-05 Become a Mentor — `/mentors/apply`
- **Layout:** Benefits, requirements, earnings explainer, "Apply now" → `/signup?role=mentor`.

#### PUB-06 Certificate verification — `/verify/:certificateId`
- **Layout:** Verification result card: "Verified certificate" badge, holder name, track, issue date, certificate ID, skills, readiness score at issue, mentor endorsement; "View talent profile" (if public).
- **States:** Invalid ID → "We couldn't verify this certificate" + "Check the ID and try again". Revoked → "This certificate was revoked on {date}".

#### AUTH-01 Log in — `/login`
- **Components:** email, password (show/hide), "Remember me", "Forgot password?", "Log in", "Continue with Google", link "New here? Create an account".
- **Interactions:** Successful login → role home (multi-role → last used area).
- **Edge cases:** Wrong credentials → inline "Email or password is incorrect". 5 failed attempts → "Too many attempts. Try again in 15 minutes or reset your password". Unverified email → redirect to AUTH-05.

#### AUTH-02 Sign up — `/signup`
- **Layout:** Step 1 role picker (3 large cards: "I want to learn", "I want to hire", "I want to mentor"; preselected via `?role=`) → Step 2 form (full name, email, password with strength meter, terms checkbox) → "Create account".
- **Edge cases:** Email already used → "An account with this email exists. Log in instead?" with link.

#### AUTH-03 Forgot password, AUTH-04 Reset password, AUTH-05 Verify email
- Standard. AUTH-05 has 6-box code input, auto-advance, paste support, "Resend code" with 60 s countdown.

### 9.2 Onboarding

#### ONB-01..10 Learner onboarding — `/onboarding/learner/:step`
- **Layout:** the app's existing onboarding/stepper layout. One question per screen, centered, progress bar "Question {n} of 7" at the top, `OptionTile` grid below the question, "Back" bottom-left. Exact questions, options, glyph icons and interaction rules are in Section 6.1.
- **ONB-01 skill picker:** tabs "Tech" / "Corporate" above the grid, search field "Search skills" (filters tiles as you type; no results → "No skills match '{query}'" + "Clear search"), "Not sure yet" tile last.
- **ONB-08 mentor cards:** avatar, name, role at company, specialties, rating, timezone, "Match 92%", button "Choose". Link "Pick for me" under the cards.
- **ONB-09:** `CMP-CALENDAR-PICKER`, "Confirm" (primary), "Book later" (link).
- **ONB-10:** summary card + "Go to my dashboard".
- **States:** mentor recommendations loading → 3 skeleton cards; none available → "All mentors for this skill are full right now. We'll assign one within 48 hours." + "Continue". Placement check (ONB-07 "Take the check") opens the 10-question check in the Assessment taking layout (LRN-13), then returns to ONB-08 with the result shown as a toast ("You scored 85%. You'll start at Level 2 after your mentor confirms.").
- **Edge cases:** user closes the browser mid-flow → resumes at the saved question. Skill marked "Coming soon" → tile shows a "Coming soon" pill; choosing it opens "Join the waitlist for {skill}?" with "Join waitlist" and "Pick another skill".

#### ONB-M1..M4 Mentor onboarding; ONB-E1..E4 Employer onboarding
- As defined in 6.1. Finish screens show status ("Under review" / "Verification pending") with what happens next and expected time ("Usually 2 business days").

### 9.3 Learner

#### LRN-01 Learner Home — `/app/home`
- **Purpose:** Answer "What should I do now?"
- **Layout (desktop):**
  - Main column: Greeting ("Good evening, Tolu") → `CMP-NEXT-ACTION` (e.g. "Continue: Lesson 3 — Visual hierarchy", progress bar, "Resume") → "This week" plan (list of tasks with checkboxes: lessons, assigned items "Assigned by Ifeoma", session prep) → "Upcoming sessions" (next 2, with "Join" when active) → "Recommended practice" (Tutor practice cards based on weak topics).
  - Right rail: Track progress card (`CMP-LEVEL-STEPPER` + current level %) → Readiness score ring with band label → "Your mentor" card (avatar, "Message", "Book").
- **Next-action priority logic (in order):** session starting within 15 min → overdue required item (e.g. unbooked Kickoff/Checkpoint) → failed exam with retake available → in-progress lesson → next lesson → gate item.
- **States:** First-time (no progress): next action "Start Lesson 1: What is product design?"; empty "Upcoming sessions": "No sessions booked" + "Book a session".
- **Edge cases:** Learner completed all levels → next action "Complete your talent profile" or "Browse jobs". Missed 2 required sessions → warning banner "You've missed 2 sessions. Missing another may pause your progress." Plan expired → banner "Your plan has ended" + "Renew".

#### LRN-02 My Learning — `/app/learn`
- **Layout:** Track header (name, overall %, est. completion date) → `CMP-LEVEL-STEPPER` → Level cards L1–L4 (status, % complete, modules count, gate status summary e.g. "2 of 4 gate items done", button "Continue"/"Review"/"Locked") → "Other tracks" (enroll in a second track) → Bookmarks and Notes tabs.
- **Edge cases:** Enrolled in 2 tracks → track switcher dropdown at top.

#### LRN-03 Level detail — `/app/learn/:trackId/level/:n`
- **Layout:** Level title + description → Progress bar → Tabs: "Modules" (default), "Gate", "Resources".
  - Modules: accordion; each module shows lessons list (icon by type, title, duration, status: done ✓ / in progress / not started / locked (lock icon)). Mentor note blocks inline where present.
  - Gate: `CMP-GATE-CHECKLIST` with each requirement and its action button ("Take exam", "Submit project", "Book checkpoint").
  - Resources: downloadable files, glossary, recordings of live classes.
  - Right rail: "Your mentor" card with next required session; "Ask Tutor" card.
- **Interactions:** lesson row → `LRN-04`; locked lesson click → tooltip "Complete '{previous lesson}' first".
- **Edge cases:** Level locked (user navigated by URL) → locked overlay "Complete Level {n-1} to unlock" + module titles preview.

#### LRN-04 Lesson player — `/app/lesson/:lessonId`
- **Layout:** Top: breadcrumb (Track › Level › Module), "Back to level", lesson X of Y. Main: content area by type (video player / article / exercise / live class card / quiz). Below: tabs "Overview", "Transcript" (video), "Notes", "Discussion" (peer Q&A, read-only phase 1 — see Q7). Right rail (collapsible): module lesson list. Bottom bar: "Previous", "Mark complete" (auto for video/reading), "Next lesson".
- **Interactions:** "Ask Tutor about this moment" button on video controls; text highlight → floating "Ask Tutor" / "Add note"; notes auto-save with timestamp; speed, captions, fullscreen; mobile: "Download" toggle.
- **Exercise type:** task prompt → workspace (text answer, file upload, or image annotation) → "Submit" → AI feedback card (what's good, what to improve, score) → "Try again" / "Continue".
- **Live class type:** before: date/time, mentor, "Add to calendar", "Join" (active 10 min before); after: recording + summary.
- **States:** video buffering → spinner over player only; video fails → "This video couldn't load" + "Retry" + "Read transcript instead".
- **Edge cases:** Lesson updated by admin since learner started → banner "This lesson was updated on {date}". Learner on last lesson of level → "Next" becomes "Go to Level gate".

#### LRN-05 Tutor (full page) — `/app/tutor`
- **Layout:** Left: conversation list (search, "New chat", grouped by date, each with title auto-generated). Center: `CMP-CHAT` with context chip, mode switch ("Explain" / "Practice" / "Review my work"), suggested prompt chips, composer (text, attach image/file, voice input). Each Tutor message: copy, thumbs up/down, "Still stuck? Ask a mentor".
- **Interactions:** "Practice" mode → Tutor generates question cards with answer inputs and grades inline. "Review my work" → upload → structured feedback.
- **States:** empty (no chats) → "Ask me anything about your track" + 4 starter prompts; streaming reply shows typing indicator and stop button; error → message bubble "I couldn't respond. Retry".
- **Edge cases:** daily limit reached (free) → composer disabled with "You've used today's 20 messages. Resets at midnight." + "Upgrade". Off-topic or unsafe request → polite refusal message. During active exam → full page shows "Tutor is paused while you're taking an exam".

#### CMP-TUTOR-DRAWER (component, used in LRN-03, LRN-04, LRN-14, LRN-15)
- Same as LRN-05 center pane, in `CMP-DRAWER`; header has "Open full page" icon and close.

#### LRN-06 Mentors — `/app/mentors`
- **Layout:** "Your mentor" hero card (avatar, name, title, rating, specialties, next session, buttons "Message", "Book a session", overflow "Change mentor") → "Required sessions" list (Kickoff ✓, L1 Checkpoint — "Book", etc.) → "Office hours this week" (group sessions with "Reserve seat", seats left) → "Other mentors" directory (filter by specialty, availability, rating; cards with "View profile").
- **Edge cases:** Change mentor already used this level → item disabled with tooltip "You can change mentor again at Level {n+1}". Primary mentor inactive/left → banner "Ifeoma is no longer available. Choose a new mentor" with picker.

#### LRN-07 Mentor profile — `/app/mentors/:mentorId`
- **Layout:** Header (avatar, name, title @ company, rating + review count, timezone, languages) → About → Specialties → Experience → Reviews list → Availability preview (next 5 slots) → "Book a session" (sticky on mobile).

#### LRN-08 Book a session — `/app/book/:mentorId?type=&topic=`
- **Layout:** `CMP-STEPPER-FORM` 4 steps (type → time → agenda → review). Right rail: summary card updating live (mentor, type, length, date, credits cost, balance after).
- **Step 1:** session type radio cards with length, cost, description; required/free types highlighted if due.
- **Step 2:** `CMP-CALENDAR-PICKER`; days without slots disabled; "No slots this week" → "Next week" + "Join waitlist for earlier slot".
- **Step 3:** topic (required, 120 chars), details (optional), attachments (max 3 files, 10 MB each).
- **Step 4:** review + cancellation policy text + "Confirm booking".
- **Success:** confirmation screen as in F3.
- **Edge cases:** see F3. Booking a required session already booked → "You already have a Checkpoint booked on {date}" + "View session" / "Reschedule".

#### LRN-09 Sessions — `/app/sessions`
- **Layout:** Tabs "Upcoming" / "Past" / "Cancelled". Each row/card: type badge, mentor, date/time, status, actions ("Join" | "Reschedule" | "Cancel" for upcoming; "View notes" | "Rate" for past).
- **States:** Upcoming empty → "No upcoming sessions" + "Book a session".
- **Edge cases:** session in progress → row highlighted "Live now" + "Join". Within 12 h → "Reschedule"/"Cancel" show tooltip about policy; cancel confirm warns "You'll lose 1 credit".

#### LRN-10 Session detail — `/app/sessions/:sessionId`
- **Upcoming:** countdown, mentor, agenda (editable until start), attachments, device check button ("Test camera and mic"), "Join" (disabled until 10 min before, label "Join opens at 6:50 PM").
- **Past:** mentor notes, action items (checkboxes; checking marks them done on Home), recording (if enabled), rating (if not yet rated).
- **Missed:** "You missed this session" + "Book again".

#### SHR-01 Live session room — `/room/:sessionId` — Learner, Mentor, Employer (interviews)
- **Layout:** Video tiles (self + other), control bar (mic, camera, screen share, chat, notes, timer "12:41 left", "Leave"), side panel tabs: "Chat", "Agenda", "Notes" (mentor: private notes + shared action items; learner: personal notes).
- **Interactions:** "Leave" → confirm; mentor has "End session" → marks complete → post-session form.
- **States:** connecting → "Connecting..."; other party not joined → "Waiting for Ifeoma to join"; poor connection → banner "Your connection is unstable"; permission blocked → "Allow camera and microphone in your browser settings" with steps.
- **Edge cases:** session time over → 5-min warning, then soft end (can continue 10 min more). Mentor no-show after 10 min → learner sees "Ifeoma hasn't joined. Report no-show" → credit refunded + reschedule prompt.

#### LRN-11 Assessments hub — `/app/assessments`
- **Layout:** Tabs "To do" / "Completed". To do: cards for available exams/projects with status ("Ready", "Locked — finish lessons first", "Retake on {date}"), due dates for projects. Completed: table (name, type, date, score, result badge, "View").
- **States:** To do empty → "You're all caught up" + "Continue learning".

#### LRN-12 Assessment intro — `/app/assessments/:id/intro`
- **Components:** title, type, duration, questions, passing score, attempts left, topics covered, rules list, "I'm ready" checkbox, "Start exam" (disabled until checked), "Not now".
- **Edge cases:** no attempts left → "No attempts left" + "Book Recovery Session". In cooldown → "Available {date/time}" with countdown; Start disabled.

#### LRN-13 Assessment taking — `/app/assessments/:id/take`
- **Layout:** Focus mode (no sidebar/tab bar). Top: exam title, timer, "Submit exam". Main: question (number, text, media, answer input by type). Bottom: "Previous", "Flag for review", "Next". Side (desktop) / bottom sheet (mobile): question navigator grid with legend.
- **Question types and inputs:** single choice (radio), multi-select (checkboxes, "Select all that apply"), short answer (textarea, 500 chars), image hotspot (click on image to place marker), ordering (drag to reorder, with keyboard up/down buttons).
- **Interactions:** "Submit exam" → confirm modal listing unanswered and flagged counts.
- **States:** saving indicator per answer ("Saved"); reconnecting banner; time warnings at 5 min and 1 min (toast + timer emphasis).
- **Edge cases:** browser refresh → resume same question with timer continuing; tab switch → warning toast "Leaving the exam window is recorded" and counter; time up → auto-submit screen "Time's up — your answers were submitted".

#### LRN-14 Assessment result — `/app/assessments/:id/result`
- **Layout:** Result header (score ring, "Passed"/"Not passed", pass mark) → Topic breakdown (bars per topic) → Question review (allowed after pass, or after final attempt; otherwise "Review unlocks after you pass") → "Explain my mistakes" (opens Tutor drawer in post-exam mode) → Next action card (gate checklist status or retake info).
- **States:** short answers pending AI/mentor review → "Final score pending — short answers are being reviewed" with provisional score.

#### LRN-15 Project — `/app/projects/:projectId`
- **Layout:** Brief (context, task, deliverables, due date), rubric preview (criteria and what "Meets expectations" means), resources, submission area (file upload, link fields, notes to mentor), status timeline (Not started → Submitted → In review → Graded).
- **After grading:** rubric scores with mentor comments per criterion, overall result, "Book a Project Review session", "Resubmit" (if needs revision; attempts left).
- **Edge cases:** past due → "Overdue" badge but submission still allowed (soft due). Upload fails → per-file error with retry. Link not public (e.g. Figma permissions) → warning "Make sure your link is viewable by anyone with the link".

#### LRN-16 Level gate review — `/app/gate/:trackId/:n`
- **Layout:** Gate checklist full page, with per-item details and actions; when complete → `CMP-SUCCESS` → "Start Level {n+1}".

#### LRN-17 Career hub — `/app/career`
- **Layout:** Readiness ring + band + "How it's calculated" popover → "Improve your score" list (actions with point gains, e.g. "Add 2 portfolio projects +6") → Certification status card (Not eligible / In progress / Pending review / Certified) → Talent profile completeness card → "Jobs for you" preview (3) → Applications summary.
- **Edge cases:** pre-L4 learner → jobs preview shows "Get certified to apply" overlay.

#### LRN-18 Certificates — `/app/career/certificates`
- **Layout:** Certificate cards (track, date, ID) with "View", "Download PDF", "Share to LinkedIn", "Copy verify link". Empty: "Your certificate will appear here" + progress toward it.

#### LRN-19 Talent profile editor — `/app/career/profile`
- **Layout:** Two columns: form (sections listed in 6.8) and live preview "How employers see you". Top: completeness % and "Show me on the Talent Board" toggle.
- **Edge cases:** toggle disabled pre-certification with explanation; salary range min > max → inline error; profile hidden while employed (auto-off after hire, with notice "You're hidden from the Talent Board because you've been hired").

#### LRN-20 Jobs board — `/app/career/jobs`
- **Layout:** `CMP-FILTER-BAR` (role, location, work mode, salary, company) → job cards (title, company, logo, location, mode, salary range, posted date, match % to profile, "Save", "View"). Tabs "All jobs" / "Saved".
- **Empty:** "No jobs match these filters" + "Clear filters".

#### LRN-21 Job detail — `/app/career/jobs/:jobId`
- **Layout:** Header (title, company, salary, location, "Apply" primary, "Save") → description → requirements (skills with ✓ if learner has verified skill) → about company → similar jobs.
- **Apply:** modal with screening questions, cover note (optional), profile snapshot preview → "Submit application" → success.
- **Edge cases:** not certified → "Apply" replaced by "Get certified to apply". Already applied → "Applied on {date}" + "View application". Job closed → "This job is no longer accepting applications".

#### LRN-22 My applications — `/app/career/applications`
- **Layout:** list with status timeline (Applied → Shortlisted → Interview → Offer → Hired / Not selected). Interview requests show "Pick a time" inline (choose from 3 proposed slots or "Suggest another time").
- **Edge cases:** interview request expires in 72 h → "Expires in 1 day" badge.

#### LRN-23 Offer review — `/app/career/offers/:offerId`
- **Layout:** Offer letter summary (company, role, start date, salary, pay frequency, benefits, payroll via Ajian Labs HR), full letter (PDF viewer), expiry date, actions "Accept offer", "Decline", "Ask a question" (opens message to employer).
- **Accept:** confirm modal "Accept this offer from {Company}?" → `CMP-SUCCESS` "Congratulations, you're hired" → "Set up Ajian Labs HR".
- **Decline:** reason select (optional) → confirm.
- **Edge cases:** offer expired → actions disabled + "This offer expired on {date}. Message the employer". Multiple offers → banner "You have 2 open offers" with links.

#### LRN-24 Plans and session credits — `/app/upgrade`
- **Layout:** Plan comparison table (Free / Standard / Pro — features: levels, Tutor limit, credits per month, office hours, certification) → current plan badge → credit packs (5 / 10 / 20 credits) → checkout modal (simulated) → success.
- **Edge cases:** payment failed → "Payment didn't go through" + "Try another method".

### 9.4 Shared

#### SHR-02 Messages — `/app/messages` (and `/mentor/...`, `/employer/...` equivalents)
- **Layout:** Inbox list (avatar, name, role badge, last message preview, time, unread dot) + thread view (`CMP-CHAT`). Threads can be linked to context (lesson, session, job) shown as a header chip.
- **Rules:** Learners can message their mentors and employers who contacted them; employers can message candidates only after an interview request or application.
- **States:** empty inbox → "No messages yet".
- **Edge cases:** blocked/reported user → composer replaced with "You can't reply to this conversation".

#### SHR-03 Notifications — `/app/notifications`
- **Layout:** Filters (All, Learning, Sessions, Career, HR), list grouped by Today / Earlier, "Mark all as read".

#### SHR-04 Settings — `/app/settings`
- **Sections:** Account (name, email, password), Profile photo, Notifications (per category: in-app / email toggles), Timezone and language, Privacy ("Share Tutor history with my mentor", profile visibility), Plan and billing (learner), Security (2FA, active sessions, HR PIN for employees), Delete account (`CMP-CONFIRM` requiring typing "DELETE").

### 9.5 Ajian Labs HR (Employee)

#### HR-01 HR Home — `/hr/home`
- **Layout:** Header with hide/show amounts toggle → Next payday card (date, expected net, countdown) → Three stat cards (Salary wallet, Total savings, Investments value), each with one caption line → Quick actions ("Add to savings", "Invest", "Plan a trip", "Request time off") → Recent activity (transactions list) → Opportunities carousel (featured savings rate, investment, travel deal).
- **States:** first payday not yet → "Your first payday is {date}" with explainer.
- **Edge cases:** last payout failed → red banner at top with fix action. Employment ended → read-only mode banner "Your employment with {Company} ended on {date}. You can still access savings and investments."

#### HR-02 Pay — `/hr/pay`
- **Layout:** Next payday card → Salary split card (donut: main account / savings goals; "Edit split") → Payslips table (month, gross, deductions, net, status, "View") → Payout account summary ("GTBank ••••4821", "Change").
- **Empty:** "Your payslips will appear here after your first payday".

#### HR-03 Payslip detail — `/hr/pay/:payslipId`
- **Components:** period, pay date, employer, earnings lines, deductions lines, net pay, where it went (account, goals), "Download PDF", "Report an issue" (opens form to support/employer).

#### HR-04 Payout account — `/hr/pay/account`
- **Components:** current account card; "Change account" flow (bank select, account number, auto-resolved name, PIN confirm). Notice: "Changes apply from the next payday if made 3+ days before it".
- **Edge cases:** account name mismatch with profile → warning, requires confirmation.

#### HR-05 Savings — `/hr/savings`
- **Layout:** Total savings tile (+ interest earned) → Goals grid (card: icon, name, saved / target, progress bar, target date, rate, auto-save badge) → "New goal" → Savings products info (Flexible vs Locked).
- **Empty:** "Start your first savings goal" + suggested goals chips ("Emergency fund", "Rent", "Travel", "Gadget").

#### HR-06 New savings goal — `/hr/savings/new`
- Stepper as in F9. Projection preview updates live.

#### HR-07 Savings goal detail — `/hr/savings/:goalId`
- **Layout:** Progress ring, saved / target, projection line chart, auto-save rule card ("10% of every salary" — "Edit", "Pause"), transactions list, actions "Add money", "Withdraw", overflow "Edit goal", "Close goal".
- **Edge cases:** locked goal → "Withdraw" disabled before maturity with tooltip "Locked until {date}"; early break option shows penalty in confirm. Goal reached → `CMP-SUCCESS` + "Withdraw" / "Keep saving" / "Move to investment".

#### HR-08 Invest — `/hr/invest`
- **Layout:** Tabs "Opportunities" / "My portfolio". Risk profile chip ("Balanced · Retake"). Opportunities: filters (type, risk, min amount, tenor) + product cards (name, provider, type, risk dots 1–5, expected return "up to 14% p.a. · not guaranteed", min amount, tenor, "View"). Portfolio: total value, gain/loss, holdings list (name, invested, current, return %, maturity, "Redeem").
- **States:** no risk profile → overlay card "Take the 2-minute risk quiz first" + "Start".
- **Empty portfolio:** "You haven't invested yet" + "Explore opportunities".

#### HR-09 Product detail — `/hr/invest/:productId`
- **Layout:** summary, key facts table, "What could go wrong", fees, performance chart (1M/6M/1Y/All), documents, provider info, sticky "Invest" button → invest drawer (F10).
- **Edge cases:** product paused by admin → "Not accepting new investments" + "Notify me".

#### HR-10 Risk profile quiz — `/hr/invest/risk-profile`
- 5 single-choice questions, one per screen, progress bar → result card with description and "See matching opportunities".

#### HR-11 Travel — `/hr/travel`
- **Layout:** "Plan a trip" CTA card → My trips (cards: destination, dates, countdown, % funded) → Travel deals feed (deal cards: destination, partner, price from, valid until, "View deal").
- **Empty trips:** "Where do you want to go?" + "Plan a trip".

#### HR-12 Plan a trip — `/hr/travel/new`
- Stepper as in F11: destination (search with suggestions) → dates and travelers → trip type → budget (auto lines editable, total) → funding (link existing goal / create new / skip) → time off (toggle "Request time off from {Employer}", auto-calculated workdays, note) → review → "Create trip".
- **Edge cases:** dates in past → error; leave days > balance → warning "You have 3 days left. This request needs 5." (can still submit; employer decides).

#### HR-13 Trip detail — `/hr/travel/:tripId`
- **Layout:** header (destination, dates, countdown), budget vs saved progress, linked goal card, time-off status badge, checklist (default items + "Add item", each with attachment), itinerary notes (simple day list), matching deals, overflow "Edit trip", "Delete trip".

#### HR-14 Time off — `/hr/time-off`
- **Layout:** Balance tiles (Annual, Sick, Other) → "Request time off" (modal form: type, start, end, note) → Requests list with status badges, "Cancel request" for pending.

#### HR-15 Documents — `/hr/documents`
- List grouped by type (Contract, Offer letter, Payslips, Tax, Certificates), search, "Download".

#### HR-16 HR activation — `/hr/onboarding/:step`
- 4-step stepper as in 6.10, then "You're all set" with next payday info.
- **Edge cases:** ID verification fails → "We couldn't verify your ID" + reasons + "Try again"; can't proceed to salary until verified (banner on HR Home: "Verify your identity to receive salary").

### 9.6 Mentor

#### MEN-01 Today — `/mentor/home`
- **Layout:** Greeting + date → Agenda timeline (today's sessions: time, mentee, type, "Prep" / "Join") → Stat tiles (sessions this week, avg rating, reviews pending, questions pending) → Review queue preview (3) → Questions preview (3) → "Mentees needing attention" (flags: failed exam twice, inactive 7+ days, missed session).
- **Empty agenda:** "No sessions today" + "Update availability".

#### MEN-02 Mentees — `/mentor/mentees`
- **Layout:** `CMP-DATA-TABLE`: name, track, level, progress %, readiness, last active, next session, flags. Filters: track, level, flag. Row → MEN-03.
- **Empty:** "You don't have mentees yet. They'll appear when learners choose you."

#### MEN-03 Mentee detail — `/mentor/mentees/:learnerId`
- **Layout:** Header (avatar, name, track, level, readiness) + actions ("Message", "Schedule session", "Assign work", "Endorse for hire") → Tabs: "Progress" (level stepper, lessons, exam scores), "Sessions" (history + notes), "Submissions", "Tutor insights" (topics asked about, struggle areas — only if learner shares), "Notes" (private mentor notes).
- **Assign work:** modal: pick lesson/exercise from track, due date, note → appears on learner Home.
- **Endorse for hire:** modal with short endorsement text (shown on talent profile) → confirm. Only available at L4.
- **Edge cases:** learner disabled Tutor sharing → tab shows "{Name} hasn't shared Tutor history".

#### MEN-04 Schedule and availability — `/mentor/schedule`
- **Layout:** Week calendar (sessions as blocks, availability as shaded areas) + "Edit availability" (weekly recurring hours per day, exceptions/time off, max sessions per day, buffer between sessions) + office hours creation ("New office hours": title, date, time, capacity).
- **Edge cases:** removing availability with booked sessions → warning listing affected sessions with option to keep them or cancel and notify.

#### MEN-05 Session prep + notes — `/mentor/sessions/:sessionId`
- **Before:** mentee snapshot (level, recent scores, weak topics, Tutor topics), agenda + attachments, previous session action items status, "Join".
- **After:** notes editor (private / shared toggle per note), action items list (shared to learner), checkboxes "Mark as Checkpoint complete" (for checkpoint type, required to unlock gate) or "Mock interview result" (rubric) → "Save and close".
- **Edge cases:** learner no-show → "Mark as missed" button after 10 min.

#### MEN-06 Review queue — `/mentor/reviews`
- **Layout:** table: learner, project/assessment, submitted date, due-by (SLA 3 days), status. Sort by due-by. Overdue rows flagged.

#### MEN-07 Grade submission — `/mentor/reviews/:submissionId`
- **Layout:** split: left submission viewer (files, links, images with annotation tool), right `CMP-RUBRIC` + overall comment + result ("Exceeds", "Meets expectations", "Needs revision") → "Submit grade" (confirm).
- **Edge cases:** broken link in submission → "Request resubmission" with message (doesn't count as attempt).

#### MEN-08 Escalated questions — `/mentor/questions`
- **Layout:** list (learner, lesson context, question preview, Tutor transcript available, age). Detail drawer: full question + Tutor transcript + reply composer (text, voice note, attachment) + "Suggest a session" (sends booking link with topic).
- **SLA:** 24 h; overdue badge.

#### MEN-09 Earnings — `/mentor/earnings`
- **Layout:** tiles (this month, pending, paid out) → earnings by session type table → payouts history → payout method.

#### MEN-10 Mentor profile editor — `/mentor/profile`
- Same fields as mentor public profile + rate settings + preview.

### 9.7 Employer

#### EMP-01 Overview — `/employer/home`
- **Layout:** Verification banner (if pending) → stat tiles (open jobs, candidates in pipeline, interviews this week, team members) → "Top matches for your jobs" (candidate cards) → Upcoming interviews → Pending offers → Next payroll card (if payroll enabled).
- **First-time empty:** "Post your first job or browse talent" with two actions.

#### EMP-02 Talent Board — `/employer/talent`
- **Layout:** `CMP-FILTER-BAR` (left filter panel on desktop, sheet on mobile; filters in 6.9) → results header ("124 candidates", sort: Best match / Readiness / Newest / Availability) → candidate cards grid/list toggle → compare tray (bottom sticky, shows up to 3 selected, "Compare").
- **Card actions:** "Save" (to shortlist picker), checkbox "Compare", "Request interview".
- **States:** unverified employer → names/photos blurred, "Request interview" disabled with tooltip "Available after verification".
- **Empty:** "No candidates match. Try widening readiness or location."

#### EMP-03 Candidate profile — `/employer/talent/:learnerId`
- **Layout:** header (name, headline, location, availability, expected salary, readiness, certificate badge with verify link) → actions ("Request interview", "Save", "Message" if allowed) → tabs: "Overview" (bio, skills with verified badges), "Projects" (portfolio with mentor grades), "Assessments" (level exam scores by topic), "Endorsement" (mentor quote + mentor profile), "CV".

#### EMP-04 Compare — `/employer/compare?ids=`
- Side-by-side table: readiness, exam scores, project grades, skills, salary, availability, location; highlight best value per row; actions per column.

#### EMP-05 Jobs list — `/employer/jobs`
- Table: title, status (Draft/Open/Paused/Closed), applicants, in interview, posted date, actions (Edit, Pause, Close, Duplicate). "Create job".

#### EMP-06 Create job — `/employer/jobs/new`
- Stepper: basics (title, track, level, work mode, location) → details (description, responsibilities, skills chips) → compensation (salary range, pay frequency, benefits) → screening questions (up to 5) → review → "Publish" or "Save draft".
- **Edge cases:** unverified → can save draft only; "Publish" disabled with explanation.

#### EMP-07 Job pipeline — `/employer/jobs/:jobId`
- **Layout:** job header (title, status, "Edit", "Share") → Kanban columns (Suggested, Applied, Shortlisted, Interview, Offer, Hired) with counts; "Show rejected" toggle. Card: avatar, name, readiness, days in stage. Drag-and-drop (plus keyboard "Move to" menu).
- **Interactions:** card click → candidate drawer with profile summary, application answers, notes, activity, actions. Move to Interview → interview request modal. Move to Offer → `EMP-10`. Move to Rejected → reason modal.
- **Empty column:** subtle "No candidates".

#### EMP-08 Interviews — `/employer/interviews`
- Tabs Upcoming / Past. Row: candidate, job, time, interviewer(s), status (Awaiting candidate, Scheduled, Completed, Cancelled), actions ("Join", "Reschedule", "Scorecard").
- **Scorecard drawer:** criteria ratings (1–5), notes, recommendation (Strong yes / Yes / No / Strong no) → submit.

#### EMP-09 Offers — `/employer/offers`
- Table: candidate, job, salary, sent date, expiry, status (Draft, Sent, Accepted, Declined, Expired, Withdrawn), actions.

#### EMP-10 Create offer — `/employer/offers/new?candidate=&job=`
- Form: role title, start date, salary, pay frequency, benefits, probation, offer expiry, "Pay through Ajian Labs HR" toggle (explainer), attach letter or "Generate letter" → preview → "Send offer".

#### EMP-11 My Team — `/employer/team`
- Table: name, role, start date, salary, payroll status, leave balance, actions ("View", "Time-off requests" badge). Tab "Time-off requests": list with Approve / Decline (with note).
- **Edge cases:** end employment → `CMP-CONFIRM` with last working day; employee's HR switches to read-only after.

#### EMP-12 Payroll overview — `/employer/payroll`
- **Layout:** next run card (date, employees, total cost, "Run payroll"), wallet balance + "Top up" (shows bank transfer details, simulated), payroll history table (period, total, status, "View").
- **Empty:** "Hire through Ajian Labs to use payroll" / "No payroll runs yet".

#### EMP-13 Run payroll — `/employer/payroll/run`
- Stepper as in 6.11. Review step table editable per employee (bonus, deductions, note). Approve → processing animation → results (per employee: Paid / Failed with reason).
- **Edge cases:** insufficient balance → blocking alert with top-up; one employee missing payout account → row warning, can exclude or proceed (that employee marked "On hold").

#### EMP-14 Company — `/employer/company`
- Tabs: "Profile" (logo, about, website, size, industry — shown to candidates), "Members" (invite by email, roles: Owner, Recruiter, Interviewer, Payroll admin), "Verification" (status, documents), "Billing" (plan, invoices).

### 9.8 Admin

#### ADM-01 Dashboard — `/admin/home`
- KPI tiles (Section 6.12), charts (learners by level funnel, weekly certifications, hires, payroll volume), alerts list with deep links, approval queue counts.

#### ADM-02 Users / ADM-03 User detail
- Table with filters (role, status, track, signup date), bulk actions (export, suspend). Detail: profile, roles, activity timeline, enrollments, sessions, assessments, HR status, audit log, actions ("Suspend", "Reset password", "Change role", "View as" read-only).
- **Edge cases:** suspending a mentor with upcoming sessions → shows affected sessions and options to reassign.

#### ADM-04 Tracks list / ADM-05 Track builder
- Builder: tree (levels → modules → lessons) with drag reorder, add/edit lesson drawer (type, title, content upload, duration, required toggle, mentor note), gate config per level (toggles and thresholds), version status (Draft / Published), "Preview as learner", "Publish" (confirm, notes on changes).

#### ADM-06 Question bank
- Table (question preview, type, track, level, topic, difficulty, used in, pass rate). Editor drawer per type with preview. Exam blueprint editor.

#### ADM-07 Mentors
- Tabs "Applications" (queue) and "Roster" (name, tracks, mentees, rating, utilization, no-shows, status). Actions in F13.

#### ADM-08 Employers
- Verification queue with document viewer; approve / reject (reason) / request info.

#### ADM-09 Certificates
- Queue: learner, track, readiness, L4 date, evidence links → "Approve and issue" / "Reject" (reason). Issued list with "Revoke" (confirm + reason).

#### ADM-10 Payroll ops
- Runs table across employers, failed payouts list with "Retry", "Contact employee".

#### ADM-11 Financial products
- Tabs Savings / Investments / Travel deals: tables with status; editor forms (all fields in 6.10 + disclosures text). Publishing requires "Compliance reviewed" checkbox.

#### ADM-12 Moderation
- Reports queue (type, reported item, reporter, reason, date) → detail → actions (Dismiss, Remove content, Warn user, Suspend user).

#### ADM-13 Settings
- Plans and pricing, credit packs, gate defaults, Tutor limits, SLA settings, feature flags, notification templates.

---

## 10. Mock data model (for populating the UI)

Use these entities and fields. Generate at least: 1 track fully built (Product Design) + the other 16 skills from Section 6.1 as catalog entries (4 of them "live" with level outlines, the rest "coming_soon"); 12 mentors; 40 learners at mixed levels; 8 employers; 10 jobs; 3 employees with HR data.

```
User { id, name, email, avatarUrl, roles[learner|employee|mentor|employer|admin], timezone, createdAt, status[active|suspended] }
Track { id, name, category, outcome, durationMonths, hoursPerWeek, price, status[live|coming_soon], levels[] }
Level { id, trackId, number(1-4), title, description, modules[], gate: GateConfig }
Module { id, levelId, title, order, lessons[] }
Lesson { id, moduleId, type[video|reading|exercise|live|quiz], title, durationMin, required, mentorNote? }
Enrollment { id, learnerId, trackId, currentLevel, progressPct, primaryMentorId, plan[free|standard|pro], credits, startedAt }
LessonProgress { learnerId, lessonId, status[not_started|in_progress|complete], lastPositionSec }
GateStatus { learnerId, levelId, items[{ key, status[done|pending|failed|locked], actionRoute }] }
TutorConversation { id, learnerId, title, context{ lessonId?, timestampSec? }, messages[{ role[user|tutor], text, createdAt, rating? }] }
EscalatedQuestion { id, learnerId, mentorId, lessonId?, text, tutorTranscriptId?, status[open|answered], reply?, createdAt }
Mentor { userId, title, company, bio, specialties[], tracks[], rating, reviewsCount, languages[], availability[], ratePerSession, status[pending|approved|paused] }
Session { id, type[kickoff|checkpoint|project_review|coaching|mock_interview|recovery|office_hours|interview], mentorId?, learnerId, employerId?, start, end, status[scheduled|live|completed|missed|cancelled], agenda, attachments[], notes?, actionItems[], rating? }
Assessment { id, levelId, type[quiz|exam|project|mock_interview], title, durationMin?, passPct, maxAttempts, questions[] }
Attempt { id, assessmentId, learnerId, number, startedAt, submittedAt, scorePct, passed, topicScores{}, status[in_progress|submitted|grading|graded] }
Submission { id, assessmentId, learnerId, files[], links[], note, status[submitted|in_review|graded|needs_revision], rubricScores[], result?, mentorId }
Readiness { learnerId, score, band, components{ levels, exams, projects, endorsement, profile } }
Certificate { id, learnerId, trackId, issuedAt, status[pending|issued|revoked], verifyUrl }
TalentProfile { learnerId, headline, bio, location, workModes[], salaryMin, salaryMax, availableFrom, skills[{ name, verified }], projects[], endorsement?, cvUrl?, visible }
Employer { id, companyName, logoUrl, industry, size, website, verification[pending|verified|rejected], members[], walletBalance }
Job { id, employerId, title, trackId, level, description, skills[], salaryMin, salaryMax, workMode, location, status[draft|open|paused|closed], screeningQuestions[], postedAt }
Application { id, jobId, learnerId, stage[suggested|applied|shortlisted|interview|offer|hired|rejected], answers[], createdAt }
Interview { id, applicationId?, employerId, learnerId, proposedSlots[], selectedSlot?, status, scorecard? }
Offer { id, employerId, learnerId, jobId?, role, startDate, salary, payFrequency, benefits[], payViaHR, expiresAt, status[draft|sent|accepted|declined|expired|withdrawn] }
Employment { id, employeeId, employerId, role, startDate, endDate?, salary, payFrequency, leaveBalance{ annual, sick, other } }
Payslip { id, employmentId, period, payDate, gross, deductions[{ label, amount }], net, splits[{ destination, amount }], status[scheduled|processing|paid|failed], failureReason? }
PayoutAccount { employeeId, bankName, accountNumberMasked, accountName, verified }
SavingsGoal { id, employeeId, name, icon, target, saved, targetDate, product[flexible|locked], ratePct, lockedUntil?, autoSavePct?, status[active|paused|reached|closed] }
InvestmentProduct { id, name, provider, type, riskLevel(1-5), expectedReturnPct, minAmount, tenorMonths, liquidity, fees, status[live|paused|draft] }
Holding { id, employeeId, productId, invested, currentValue, startDate, maturityDate }
RiskProfile { employeeId, result[conservative|balanced|growth], takenAt }
Trip { id, employeeId, destination, startDate, endDate, travelers, type, budgetLines[{ label, amount }], linkedGoalId?, timeOffRequestId?, checklist[{ label, done, fileUrl? }] }
TravelDeal { id, destination, partner, priceFrom, validUntil, url }
TimeOffRequest { id, employeeId, type, start, end, days, note, status[pending|approved|declined|cancelled] }
PayrollRun { id, employerId, period, total, status[draft|processing|completed|partial_failed], items[{ employeeId, amount, status }] }
Notification { id, userId, category, text, deepLink, read, createdAt }
```

---

## 11. Notification catalog

| Event | Recipient | Text (exact) | Deep link |
|-------|-----------|--------------|-----------|
| Session booked | Learner, Mentor | "Session booked with {name} on {date}, {time}" | LRN-10 / MEN-05 |
| Session reminder 24 h / 15 min | Learner, Mentor | "Your session with {name} starts {in 24 hours / in 15 minutes}" | LRN-10 / MEN-05 |
| Session cancelled by mentor | Learner | "{mentor} cancelled your session. Your credit was returned. Pick a new time." | LRN-08 |
| Mentor replied to question | Learner | "{mentor} answered your question about {lesson}" | SHR-02 |
| New escalated question | Mentor | "{learner} needs help with {lesson}" | MEN-08 |
| Project graded | Learner | "Your project '{name}' was reviewed: {result}" | LRN-15 |
| New submission to review | Mentor | "{learner} submitted '{name}' for review" | MEN-07 |
| Exam retake available | Learner | "You can retake {exam} now" | LRN-12 |
| Level unlocked | Learner | "Level {n} is unlocked" | LRN-03 |
| Assigned work | Learner | "{mentor} assigned you '{item}'" | LRN-01 |
| Certified | Learner | "You're certified in {track}" | LRN-18 |
| Interview request | Learner | "{company} wants to interview you for {job}" | LRN-22 |
| Interview slot accepted | Employer | "{learner} confirmed an interview on {date}" | EMP-08 |
| Offer received | Learner | "You received an offer from {company}" | LRN-23 |
| Offer accepted/declined | Employer | "{learner} {accepted/declined} your offer" | EMP-09 |
| Salary paid | Employee | "You've been paid {amount}" | HR-03 |
| Payout failed | Employee, Employer | "Salary payout failed: {reason}" | HR-04 / EMP-13 |
| Auto-save completed | Employee | "{amount} moved to {goal}" | HR-07 |
| Goal reached | Employee | "You reached your '{goal}' goal" | HR-07 |
| Investment matured | Employee | "{product} matured. {amount} is available" | HR-08 |
| Time-off decision | Employee | "Your time off for {dates} was {approved/declined}" | HR-14 |
| Time-off request | Employer | "{employee} requested time off for {dates}" | EMP-11 |
| Mentor application decision | Mentor | "Your mentor application was {approved/not approved}" | MEN-01 |
| Employer verified | Employer | "Your company is verified. You now have full access to the Talent Board." | EMP-02 |

---

## 12. Microcopy principles (content only, not visual)
- Plain, encouraging, direct. Second person ("you").
- Failure messages always say what to do next ("You need 70% to pass. Review these 3 topics, then retake on Sat.").
- Never blame the user; never use jargon in HR money flows ("interest" fine, "APY" explained).
- Buttons start with a verb ("Book session", "Submit project", "Run payroll").
- Money risk language is explicit: "You could lose some or all of the money you invest."

---

## 13. Out of scope for this pass
- Illustration and photography beyond avatars and track covers (none in the app for now).
- Real integrations: payments, banking, KYC, video provider, calendar sync, LLM provider.
- Peer community/forums beyond read-only lesson discussion.
- Native apps, offline sync beyond downloaded videos.
- Multi-language UI (English only for now).

---

## 14. Open questions

Answering these will tighten the next version. Where an assumption was needed, it's noted.

| # | Question | Current assumption |
|---|----------|--------------------|
| Q1 | Product name | Confirmed: "Ajian Labs" |
| Q2 | Is the 17-skill list in Section 6.1 right, and which launch first? | All 17 listed; Product Design fully built; others catalog entries |
| Q3 | Which country/currency is primary? Do employers pay in USD? | Nigeria, ₦ for learners/employees; employers can pay in $ |
| Q4 | Business model for learners: free tier, subscription, one-time per track, or income share after hire? | Free (L1 only) + Standard/Pro subscriptions + credit packs |
| Q5 | Are mentors paid per session, per mentee, or salaried? | Per session |
| Q6 | Do Level Exams need webcam proctoring? | No proctoring; tab-switch logging only |
| Q7 | Should learners have a peer community (cohorts, forums, group projects)? | Read-only lesson discussion only |
| Q8 | Is Ajian Labs HR the employer of record (EOR) or only a payroll/payout layer for the employer? | Payout layer; employer is the employer of record |
| Q9 | Are savings/investment/travel products Ajian Labs' own or from licensed partners? | Licensed partners, curated by Admin |
| Q10 | Should non-graduates (employees hired elsewhere) ever be able to use HR? | No, Ajian Labs hires only |
| Q11 | Does an employer pay a placement fee per hire, a subscription, or both? | Subscription + placement fee (pricing screen placeholder) |
| Q12 | Should the AI Tutor have a name and personality? | Name "Tutor" (placeholder) |
| Q13 | Can learners pick any mentor per session, or only their primary mentor for required sessions? | Required sessions with primary mentor; optional sessions with any mentor |
| Q14 | Is the Talent Board visible to learners themselves (e.g. to see how they rank)? | No |
| Q15 | Do you want a dedicated mobile-first experience for HR (it may get most traffic on phones)? | Responsive web, mobile tab bar for HR |

---

## 15. Suggestions under consideration (do NOT build unless told)
These ideas came up during planning. They are not part of the build. Listed so the builder doesn't propose them again and so Ajian Labs can decide.

| # | Suggestion | Why it might help | Affects |
|---|-----------|-------------------|---------|
| S1 | Cohorts: learners who start a track the same month see each other and share office hours | Accountability and community, lower drop-off | LRN-01, LRN-06 |
| S2 | Offline lesson packs for low data (download a whole module) | Many learners are mobile and data-limited | LRN-04 |
| S3 | Employer "hire-to-train" requests: employer asks Ajian Labs to train N people for a specific role | Guaranteed demand for graduates | EMP-*, ADM-* |
| S4 | Salary advance from HR (small, before payday) | Common need, keeps employees in the hub | HR-02 |
| S5 | Mentor matching re-check after L1 (suggest switching if ratings are low) | Better learner–mentor fit | LRN-06 |
| S6 | WhatsApp reminders for sessions and paydays | Higher show-up rates in the target market | Notifications |
| S7 | Public talent profile pages that learners can share | Organic employer discovery | LRN-19, PUB-* |

---

# PART B: DESIGN SYSTEM

> **Fallback reference only.** The approved UI already built in AI Studio and its design system (Section 0.0.1) win wherever they differ from anything below. Use this part only when the existing app has no example of something, and then adapt it to the app's existing tokens. Never restyle existing screens to match this part.

Original visual reference: **cercli.com** (marketing site and the product screenshots shown on it). The values below were measured from that site.

## 16. Design principles

1. **Quiet canvas, clear content.** Light gray app background, white cards with a thin border, near-black green text. Color is used for meaning (status, the one primary action), not decoration.
2. **One font, few sizes.** Switzer everywhere, three weights, a short type scale.
3. **Air.** Big margins, generous card padding, lots of space between sections. A screen should feel half empty rather than full.
4. **Cards that answer one question.** Each card has a title, one key number or list, and at most one action at the bottom (like the "Annual leave" card in the reference: label, "18.5 of 25 days left", a thin progress bar, one caption, one full-width "Book time off" button).
5. **Lists over charts.** Prefer a plain list or table with status pills. Use a chart only where a trend matters (savings projection, investment performance, admin funnel).
6. **Predictable.** Same position for the same thing on every page: page title top-left, primary action top-right, filters directly above the list they filter.

## 17. Typography

**Font family: Switzer** (the font used on cercli.com). Free, from Fontshare.

```html
<link rel="preconnect" href="https://api.fontshare.com">
<link href="https://api.fontshare.com/v2/css?f[]=switzer@400,500,600&display=swap" rel="stylesheet">
```
```css
--font-sans: "Switzer", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
```
- Use only weights **400 (regular), 500 (medium), 600 (semibold)**. Never 700+ and never italics except in quoted mentor endorsements.
- Numbers in tables, money and stats use `font-variant-numeric: tabular-nums;`.
- No second font. No monospace except the `⌘K` key hint and certificate IDs (`ui-monospace, SFMono-Regular, Menlo, monospace`).

### 17.1 Type scale (app)
| Token | Size / line height | Weight | Letter spacing | Use |
|-------|-------------------|--------|----------------|-----|
| `--text-display` | 40 / 44 px | 500 | -0.03em | Success screens (`CMP-SUCCESS`) title only |
| `--text-h1` | 28 / 36 px | 600 | -0.02em | Page title (one per page) |
| `--text-h2` | 20 / 28 px | 600 | -0.01em | Section titles inside a page, modal titles |
| `--text-h3` | 16 / 24 px | 500 | 0 | Card titles, list group titles, drawer titles |
| `--text-stat` | 32 / 36 px | 600 | -0.02em | Big numbers in stat cards ("18.5", "₦412,500") |
| `--text-body` | 15 / 24 px | 400 | 0 | Default text, lesson reading uses 17 / 28 px |
| `--text-body-strong` | 15 / 24 px | 500 | 0 | Row titles, names, button labels |
| `--text-small` | 13 / 20 px | 400 | 0 | Meta lines, captions, helper text, secondary row text |
| `--text-label` | 12 / 16 px | 500 | 0.04em, UPPERCASE | Table column headers only |
| `--text-tiny` | 12 / 16 px | 500 | 0 | Pills, badges, counts |

### 17.2 Type scale (public site)
The public site follows the reference's larger marketing scale:
| Token | Desktop | Mobile | Weight | Letter spacing |
|-------|---------|--------|--------|----------------|
| `--mkt-hero` | 72 / 76 px | 40 / 44 px | 500 | -0.04em |
| `--mkt-h2` | 48 / 56 px | 32 / 38 px | 400 | -0.04em |
| `--mkt-h3` | 32 / 38 px | 24 / 30 px | 400 | -0.04em |
| `--mkt-lead` | 22 / 30 px | 18 / 26 px | 400 | -0.02em |
| `--mkt-body` | 16 / 24 px | 16 / 24 px | 400 | 0 |

## 18. Color

All colors are CSS variables. Measured from cercli.com where marked (ref).

### 18.1 Neutrals
| Token | Value | Use |
|-------|-------|-----|
| `--ink-900` | `#081611` (ref) | Primary text, headings, dark surfaces |
| `--ink-800` | `#0E261E` (ref) | Public site dark sections, dark button hover |
| `--ink-600` | `#4B5753` | Secondary text (meta lines, row subtitles) |
| `--ink-400` | `#838A88` (ref) | Placeholder, disabled text, inactive icons |
| `--ink-200` | `#E4E7E5` | Borders of cards, inputs, tables |
| `--ink-100` | `#EFF1F0` | Dividers, hover background, search field fill, kanban column fill |
| `--canvas` | `#F7F8F7` | App page background (behind cards) |
| `--surface` | `#FFFFFF` | Cards, sidebar, top bar, modals, drawers |
| `--cream` | `#FFFFFA` (ref) | Public site page background |

### 18.2 Brand
| Token | Value | Use |
|-------|-------|-----|
| `--brand-700` | `#163B2D` | Primary button hover/pressed |
| `--brand-600` | `#1E4D3B` | **Primary button**, active segmented tab, progress bar fill, selected nav text, links |
| `--brand-100` | `#E6F0EA` | Selected row/column tint, success pill background, "Hired"/"Offered" column fill |
| `--accent-400` | `#F4EA74` (ref) | Public site CTA button ("Get started"), alert icon tile background |
| `--accent-100` | `#FEFDC8` (ref) | Soft highlight chip background ("Meet your mentor" style eyebrow chips on public site) |

Rules:
- In the app, `--brand-600` is the only "action" color. Exactly one filled primary button per view.
- Yellow (`--accent-400`) appears in the app only as the background of the icon tile in alert strips and the "Pending" pill tint. Never yellow text, never yellow buttons inside the app.
- No other brand colors. No gradients.

### 18.3 Status
| Status | Text | Background | Icon |
|--------|------|-----------|------|
| Success (Approved, Passed, Paid, Completed, Verified) | `#1E7A4C` | `#E8F5EE` | `check` |
| Warning (Pending, In review, Due soon, Processing) | `#8A6A00` | `#FDF6D8` | `clock` |
| Danger (Failed, Overdue, Declined, Rejected, Missed) | `#B42318` | `#FDECEA` | `x-circle` or `alert-circle` |
| Info (Scheduled, New, counts) | `#1D5FA8` | `#EAF2FC` | `info` |
| Neutral (Draft, Locked, Not started, Cancelled) | `--ink-600` | `--ink-100` | `lock` / `minus-circle` |

Status is never shown by color alone: always icon + text.

### 18.4 Charts
Use at most 2 series colors: `--brand-600` (main) and `--ink-400` (comparison). Projections use `--brand-600` dashed. Gridlines `--ink-100`. No area fills stronger than 8% opacity.

## 19. Spacing and layout grid

- **Base unit 4 px.** Tokens: `--space-1` 4, `--space-2` 8, `--space-3` 12, `--space-4` 16, `--space-5` 20, `--space-6` 24, `--space-8` 32, `--space-10` 40, `--space-12` 48, `--space-16` 64, `--space-20` 80, `--space-30` 120.
- **Page padding:** 40 px desktop, 24 px tablet, 16 px mobile.
- **Content width:** max 1200 px for dashboards and lists, 760 px for reading content (lessons, forms, offer letters, settings), 560 px for steppers and auth forms. Centered.
- **Vertical rhythm:** page header → first content: 32 px. Between cards in a grid: 16 px. Between page sections: 40 px. Inside cards: 24 px padding, 16 px between internal blocks.
- **Grid:** 12 columns, 24 px gutter. Common splits: 3 equal stat cards (4/4/4), main + right rail (8/4), two equal lists (6/6).
- **Rows:** list rows 64 px tall (icon/avatar 36–40 px, title + subtitle), table rows 48 px, compact table rows 40 px (admin only).
- **White space rule:** if a screen shows more than ~7 distinct blocks above the fold on desktop, remove or collapse something.

## 20. Radius, borders, elevation, icons

| Token | Value | Use |
|-------|-------|-----|
| `--radius-sm` | 6 px | Count badges, checkboxes, small icon tiles |
| `--radius-md` | 8 px | Buttons (app), inputs, selects, segmented controls, kanban cards |
| `--radius-lg` | 12 px | Cards, list containers, tables, alert strips, kanban columns |
| `--radius-xl` | 16 px | Modals, drawers (inner edge), large media |
| `--radius-pill` | 999 px | Status pills, filter chips, public site buttons, nav items on the public site, avatars stack |

- **Borders:** 1 px `--ink-200` on cards, inputs, tables. Dividers between rows 1 px `--ink-100`.
- **Elevation:** cards have **no shadow**. Only floating layers get a shadow: dropdowns, popovers, command palette, toasts, modals, drawers: `--shadow-float: 0 8px 40px rgba(8, 22, 17, 0.12);`. Modal backdrop `rgba(8, 22, 17, 0.4)`, no blur.
- **Icons:** Lucide icon set, outline, stroke 1.5 px. Sizes: 18 px in nav, 16 px inline and in buttons, 20 px in card icon tiles. Color `--ink-600` default, `--ink-900` when active.
- **Icon tiles** (as in the reference's "Annual leave" / "Pending expenses" cards): 36 × 36 px, `--radius-md`, background `--ink-100` (or the status background for status-related cards), icon 20 px centered.
- **Avatars:** circle. 24 px (inline), 32 px (lists, sidebar), 40 px (cards), 64 px (profile headers). Initials fallback: `--ink-100` background, `--ink-900` text, weight 500.

## 21. App shell (exact measurements)

Matches the cercli.com product screenshots.
- **Sidebar:** 248 px, `--surface`, 1 px right border `--ink-200`. Padding 16 px. Workspace block height 56 px with bottom border `--ink-100`. Nav item: height 36 px, padding 0 12 px, radius `--radius-md`, gap 12 px icon to label, `--text-body` (15 px) weight 400 color `--ink-900`. Hover: background `--ink-100`. Active: background `--ink-100`, weight 500. Child items: 32 px tall, 13–15 px text `--ink-600`, indented 30 px, a 1 px `--ink-200` vertical tree line on the left with small elbows. Count badges right-aligned (`CMP-COUNT`). User card at bottom: avatar 32 + name 15/500 + role 13 `--ink-600`.
- **Top bar:** 56 px, `--surface`, 1 px bottom border `--ink-200`, padding 0 40 px. Breadcrumbs `--text-small`: previous crumbs `--ink-600` with `chevron-right` separators, current crumb `--ink-900`. Search field: 280 px wide, 36 px tall, `--radius-md`, fill `--ink-100`, no border, `search` icon, placeholder "Find anything...", `⌘K` hint chip on the right (12 px, `--surface` background, 1 px border). Icon buttons 36 × 36, radius `--radius-md`, hover `--ink-100`; unread shown as a 8 px dot (`#B42318`) on the icon's top-right.
- **Content area:** background `--canvas`, page padding 40 px.
- **Page header:** `--text-h1` title; meta line `--text-small` `--ink-600` 4 px below (the reference: "Jul 2026 — Aug 2026 · 2 months · 209 team members"). Actions right-aligned, vertically centered on the title.

## 22. Page templates

Every screen in Section 9 uses one of these templates. Name the template in the screen's code comment, e.g. `// LRN-01 · template: Dashboard`.

| Template | Structure | Used by |
|----------|-----------|---------|
| **Dashboard** | Page header ("Welcome back, Tolu" + one-line summary) → optional alert strip → row of up to 3 stat cards → two-column lists (6/6) or main + rail (8/4) | LRN-01, HR-01, MEN-01, EMP-01, ADM-01 |
| **List / Table** | Page header with primary action → tabs or filter chips → toolbar (search, Filters button, sort, view toggle) → table or card list → pagination | LRN-09, LRN-11, MEN-02, MEN-06, EMP-05, EMP-09, ADM-02... |
| **Kanban** | "Back to {parent}" link → title + status pill + segmented control (e.g. "Job post" / "Candidates 16" / "Analytics") → underline tabs → filter chips + toolbar → columns | EMP-07 |
| **Detail** | Back link → header (avatar or icon, title, meta, actions) → underline tabs → tab content (cards) | LRN-07, LRN-10, MEN-03, EMP-03, HR-07, HR-13, ADM-03 |
| **Stepper** | Centered 560 px column: step indicator "Step 2 of 4" + thin progress bar → step title → fields → footer with "Back" (secondary, left) and "Continue" (primary, right). Optional right summary card on desktop | ONB-*, LRN-08, HR-06, HR-12, HR-16, EMP-06, EMP-13 |
| **Reading** | 760 px column, `--text-body` at 17/28, right rail collapsible | LRN-04 (reading), LRN-23, HR-03 |
| **Focus** | No sidebar, no top bar. Minimal header with title, timer/status and one exit action | LRN-13, SHR-01 |
| **Chat** | Left conversation list (280 px) + center chat (max 760 px) | LRN-05, SHR-02 |
| **Settings** | Left section list (200 px) + right form column (max 640 px), each section a card with its own "Save" | SHR-04, MEN-10, EMP-14, ADM-13 |
| **Auth** | Centered 400 px card on `--canvas`, logo above | AUTH-* |
| **Marketing** | Public site rules in Section 27 | PUB-* |

## 23. Interaction states (all interactive elements)

| State | Treatment |
|-------|-----------|
| Default | As specified per component |
| Hover (pointer only) | Background shifts one step (`--surface` → `--ink-100`; primary `--brand-600` → `--brand-700`). Cursor pointer. 120 ms |
| Focus-visible | 2 px outline `--brand-600` with 2 px offset. Never remove focus outlines |
| Pressed | Same as hover plus `transform: translateY(1px)` for buttons only |
| Selected / active | Background `--ink-100` + weight 500 (nav, chips) or `--brand-600` fill with white text (segmented control active tab) |
| Disabled | Opacity 0.45, cursor not-allowed, no hover. Always pair with a tooltip saying why ("Complete Level 1 to unlock") |
| Loading (button) | Label stays, a 16 px spinner replaces the trailing icon, button disabled, width does not change |
| Error (field) | Border `#B42318`, helper text replaced by error text in `#B42318` with `alert-circle` 14 px |
| Dragging (kanban) | Card lifts with `--shadow-float`, origin slot shows dashed `--ink-200` outline, target column tints `--brand-100` |

## 24. Motion

- Durations: 120 ms (hover, press), 200 ms (dropdowns, tooltips, tab changes, toasts), 250 ms (drawers, modals). Easing `cubic-bezier(0.2, 0, 0, 1)`.
- Drawers slide from the right; modals fade + scale from 0.98; toasts slide up 8 px.
- Skeletons shimmer at 1.4 s.
- Nothing loops, bounces or autoplays. `prefers-reduced-motion: reduce` turns all movement into instant opacity changes.

## 25. Components

Each component lists anatomy, variants, sizes and behavior. Use these names in code.

### 25.1 Button (`Button`)
| Variant | Look | Use |
|---------|------|-----|
| `primary` | `--brand-600` fill, white text | The single main action of a view |
| `secondary` | `--surface` fill, 1 px `--ink-200` border, `--ink-900` text | Other actions; full-width card actions like "Book time off >" |
| `ghost` | No fill, no border, `--ink-900` text, hover `--ink-100` | Toolbar actions, "See all >" in card headers may also use small `secondary` |
| `danger` | `#B42318` fill, white text | Only inside `CMP-CONFIRM` for destructive actions |
| `link` | `--brand-600` text, underline on hover | Inline text actions |
| `marketing` | `--accent-400` fill, `--ink-900` text, pill radius, 16 × 24 px padding | Public site main CTA only |
| `marketing-dark` | `--ink-900` fill, white text, pill radius | Public site secondary CTA |

Sizes: `sm` 32 px (13 px text, 12 px x-padding), `md` 40 px (15 px, 16 px), `lg` 48 px (15 px, 20 px). Radius `--radius-md` in the app. Optional trailing `chevron-right` 16 px on navigational buttons ("Book time off >", "See all >", "Upload ID >"). Label is always a verb phrase. Icon-only buttons are 36 × 36 with `aria-label` and tooltip.

### 25.2 Inputs
- Text input / select / date: height 40 px, `--radius-md`, 1 px `--ink-200` border, `--surface` fill, 12 px x-padding, `--text-body`. Label above (13 px, 500, `--ink-900`, 6 px gap). Helper below (13 px `--ink-600`). Focus: border `--brand-600` + focus ring.
- Textarea: min 96 px, auto-grows to 240 px.
- Money input: currency symbol fixed at the left inside the field in `--ink-600`; value left-aligned, thousands separators added as the user types, numeric keypad on mobile.
- Search: as the top-bar search but full width of its container.
- Checkbox 18 px (`--radius-sm`), radio 18 px, toggle 36 × 20 px (on = `--brand-600`).
- Selection cards (role picker, session type, plan): bordered card, 16 px padding; selected = 1.5 px `--brand-600` border + `check-circle` icon top-right.
- Field groups stack vertically with 20 px gap. Two fields side by side only when they are a natural pair (first/last name, start/end date).

### 25.3 Segmented control (`Segmented`)
Group of 2–4 options in a row, each 32 px tall with 1 px `--ink-200` border, `--radius-md`, 4 px gap between. Active option: `--brand-600` fill, white text (as "Candidates 16" in the reference). Optional count after the label.

### 25.4 Tabs (`Tabs`)
Underline tabs: 15 px text, `--ink-600`; active `--ink-900` weight 500 with a 2 px `--brand-600` underline. 24 px between tabs. Optional count after label in `--ink-600` ("Inbox 20", "Pipeline 5"). Tabs sync with the URL (`?tab=`).

### 25.5 Filter chips (`FilterChip`)
32 px, pill or `--radius-md` (use `--radius-md` in the app to match the reference's "Active candidates 32 / Shortlisted 32 / Declined"), 1 px `--ink-200` border, 13 px text, optional count. Selected: `--ink-100` fill, weight 500. A "Filters" ghost button with `sliders-horizontal` icon opens the full filter panel (drawer on mobile, popover on desktop). Active filter count shows on the button ("Filters · 3"). "Clear all" link appears only when a filter is active.

### 25.6 Status pill (`StatusPill`) and count badge (`CMP-COUNT`)
- Status pill: 24 px tall, `--radius-sm` (small rounded rectangle, as in the reference), 8 px x-padding, 12 px / 500 text, leading 12 px icon, colors from 18.3. Examples: "✓ Approved", "◷ Pending".
- Count badge: 20 px min width, `--radius-sm`, `#EAF2FC` background, `#1D5FA8` text, 12/500 (as the "5" next to "By entity" in the reference).
- Time chip (kanban "1h", "3d", "7d"): status pill with `clock` icon; neutral < 2 days, warning 2–5 days, danger > 5 days in stage.

### 25.7 Cards
- **Base card (`Card`):** `--surface`, 1 px `--ink-200`, `--radius-lg`, 24 px padding. Header row: `--text-h3` title left, optional small secondary "See all >" button right. No shadows, no colored top borders, no nested cards.
- **Stat card (`StatCard`):** icon tile + title in the header row → 16 px → big number (`--text-stat`) with an optional muted suffix in `--text-small` ("of 25 days left") and an optional status pill → 12 px → 4 px progress bar (`--ink-100` track, `--brand-600` fill, radius pill) → 8 px → caption `--text-small` `--ink-600` → 20 px → optional full-width secondary button. Max 3 per row.
- **Alert strip (`AlertStrip`):** full-width card 64 px tall, 16 px padding: 36 px icon tile (`--accent-400` background for attention, status background for others) + title (15/500) + subtitle (13 `--ink-600`) + optional primary `sm` button on the right ("Upload ID >"). Max one alert strip per page; if more, show "and 2 more" link.
- **Next action card (`CMP-NEXT-ACTION`):** base card, title 13 `--ink-600` ("Next up"), item title `--text-h2`, meta line, thin progress bar, one primary button ("Resume"). Always first on Home.
- **Person card:** avatar 40 + name 15/500 + subtitle 13 `--ink-600` + optional meta + actions row.

### 25.8 Lists and tables
- **List (`ListRow`):** inside a card, rows separated by 1 px `--ink-100`. Row: leading icon tile or avatar (36 px) → title (15/500) + subtitle (13 `--ink-600`) → trailing status pill and/or icon button/overflow. Whole row clickable when it leads to a detail. Matches the reference's "My requests" and "Team events" cards.
- **Table (`CMP-DATA-TABLE`):** inside a card with 0 padding. Header row: `--text-label` (12 px uppercase, 0.04em, `--ink-600`), 40 px, bottom border `--ink-200`. Body rows 48 px, 1 px `--ink-100` dividers, `--text-small` or `--text-body`. Numbers and money right-aligned with tabular numerals. First column 500 weight. Row hover `--ink-100`/50%. Row click opens detail; checkboxes appear only when bulk actions exist. Sticky header on scroll. Pagination bottom-right: "1–20 of 124" + prev/next icon buttons.
- On mobile, tables become stacked cards: first column as title, two most important columns as subtitle, status pill on the right.

### 25.9 Chat (`CMP-CHAT`, used by Tutor and Messages)
- Messages: user messages right-aligned in a `--ink-100` bubble, `--radius-lg`, max 70% width. Tutor/other messages left-aligned with no bubble, plain text on `--surface`, small 24 px avatar (Tutor uses the outline icon `message-circle-question` in a `--ink-100` tile).
- Composer: bordered box like the reference's sourcing prompt ("Senior engineer dubai" box): 1 px `--ink-200`, `--radius-lg`, 16 px padding, textarea on top, toolbar row below with `plus` (attach), context chips (secondary `sm`), and a send icon button (`--brand-600` fill, 32 px, `arrow-up` icon) on the right.
- Suggested prompts: secondary `sm` chips under the composer, max 4.
- Context chip at top of the Tutor drawer: neutral status pill with `x` to remove.
- Streaming reply: a 3-dot typing indicator (static opacity steps, no bounce) and a "Stop" ghost button.

### 25.10 Kanban (`Kanban`)
- Column: `--ink-100` fill, `--radius-lg`, 12 px padding, min width 280 px, header row: title + count (15/500) + sort icon + overflow (`grip-vertical` for reorder). Final positive column ("Hired"/"Offered") uses `--brand-100` fill.
- Card: `--surface`, 1 px `--ink-200`, `--radius-md`, 12 px padding: name (15/500), subtitle (13 `--ink-600`, truncated), bottom row with match/readiness pill + time chip. Quick-action icons (bookmark, calendar, message, overflow) appear top-right, 16 px, `--ink-600`.
- "+ Add candidate" ghost button at the bottom of each column (Suggested column only shows "Find matches").
- Keyboard: focus a card, `Space` to pick up, arrows to move, `Space` to drop; or the overflow "Move to" menu.

### 25.11 Overlays
- **Modal (`CMP-MODAL`):** width 480 px (sm) or 640 px (md), `--radius-xl`, 24 px padding, title `--text-h2`, close `x` icon button top-right, footer right-aligned: secondary then primary. Mobile: full-screen sheet.
- **Confirm (`CMP-CONFIRM`):** sm modal, title states the action as a question ("Cancel this session?"), one sentence on consequences, buttons "Keep session" (secondary) and "Cancel session" (danger).
- **Drawer (`CMP-DRAWER`):** 480 px from the right (640 px for candidate/grading drawers), full height, `--surface`, header with title + close, scrollable body, sticky footer for actions.
- **Popover / dropdown menu:** `--surface`, 1 px `--ink-200`, `--radius-lg`, `--shadow-float`, 6 px padding, items 36 px with icon + label, destructive items in `#B42318` at the bottom after a divider.
- **Tooltip:** `--ink-900` background, white 12 px text, 6 px radius, 6 × 8 px padding, 400 ms delay.
- **Toast (`CMP-TOAST`):** `--ink-900` background, white text, `--radius-md`, 12 × 16 px padding, optional "Undo" link in `--accent-400`, bottom-right desktop / bottom-center mobile, 4 s.
- **Command palette:** 640 px modal at 20% from the top, search input, grouped results (Pages, Lessons, People, Actions), arrow keys + Enter, `Esc` closes.

### 25.12 Progress and steps
- **Progress bar:** 4 px (cards) or 6 px (lesson/level headers), `--ink-100` track, `--brand-600` fill, pill radius. Label sits above it, never inside.
- **Progress ring (`CMP-PROGRESS-RING`):** 96 px (cards) / 140 px (Career hub), 8 px stroke, same colors, number in the center (`--text-stat`), band label under the ring.
- **Level stepper (`CMP-LEVEL-STEPPER`):** 4 nodes connected by a 2 px line. Completed: `--brand-600` filled circle with white `check`. Current: 2 px `--brand-600` ring, number inside. Locked: `--ink-100` circle with `lock` 14 px. Label under each node ("Foundations", "Practitioner", "Professional", "Job-Ready").
- **Stepper header:** "Step 2 of 4" (13 `--ink-600`) + 4 px progress bar. No numbered bubbles.
- **Gate checklist (`CMP-GATE-CHECKLIST`):** list rows with leading status icon (check / clock / x / lock), title, one-line status text, trailing action button (`sm` secondary, or `sm` primary for the single most important pending item).

### 25.13 Feedback states
- **Skeleton (`CMP-SKELETON`):** `--ink-100` blocks with the exact shape of the final content, radius matching, shimmer.
- **Empty state (`CMP-EMPTY-STATE`):** centered in its container, 40 px icon tile, `--text-h3` title, `--text-small` body (max 360 px wide), one `secondary` (or `primary` if it's the only action on the page) button. 48 px vertical padding.
- **Error state (`CMP-ERROR-STATE`):** same layout as empty, `alert-circle` in a danger-tinted tile, title "Something went wrong", reason, "Try again" secondary button, "Contact support" link.
- **Success screen (`CMP-SUCCESS`):** centered 480 px column, 56 px `check` in a `--brand-100` circle, `--text-display` title, one line of detail, up to 3 small stats in a row, one primary button, optional link below. No confetti.
- **Banners (page-level):** full-width strip under the top bar, 44 px, status colors from 18.3, icon + one sentence + optional link, dismiss `x` where it's informational.

### 25.14 Calendar and time slots (`CMP-CALENDAR-PICKER`)
Two columns: month grid (left, 7 columns, 40 px day cells, today ringed, days with slots in `--ink-900` 500, days without slots in `--ink-400` disabled, selected day `--brand-600` fill) and slot list (right: selected date title, 40 px slot buttons in a 2-column grid, secondary style, selected = `--brand-600` fill). Above both: "Times shown in WAT · Change". Mobile: date strip (horizontal scroll of 7 days) above the slot list.

### 25.15 Video room (`CMP-VIDEO-ROOM`)
Focus template, `--ink-900` background (the only dark app surface). Participant tiles `--radius-lg`, name label bottom-left on a `rgba(8,22,17,0.6)` chip. Control bar centered at the bottom: 48 px round icon buttons (`--ink-800` fill, white icons; off-state uses `#B42318` fill for mic/camera), "Leave" as a danger pill. Side panel 360 px `--surface` with tabs "Chat", "Agenda", "Notes".

### 25.16 Money display (`CMP-MONEY`)
`₦412,500` format: symbol + thousands separators, no decimals for NGN unless the value has kobo; USD shows 2 decimals. Positive changes prefixed "+" in `#1E7A4C`, negative "−" in `#B42318`. Hidden state shows "₦ •••••" with the same width. The eye toggle sits in the HR top bar.

## 26. Data display rules
- Dates: "12 Dec 2026"; with time "12 Dec, 4:00 PM WAT"; ranges "24 — 28 Apr" (as in the reference).
- Relative time under 7 days ("2h ago", "3d"), absolute after.
- Durations: "45 min", "1 h 30 min".
- Percentages: whole numbers ("82%") except investment returns (one decimal, "13.5% p.a.").
- Truncate long text with an ellipsis and show the full text in a tooltip.
- Never show raw IDs to learners, employees or employers except certificate IDs.

## 27. Public site (PUB-*) styling
Follows the cercli.com marketing site:
- Page background `--cream`. Hero section dark (`--ink-900` to `--ink-800`, flat, no gradient orbs) with white `--mkt-hero` headline, centered, and a yellow `marketing` button.
- Top nav: logo left, centered text links (16 px, white 70% on dark / `--ink-600` on light, pill hover), "Log in" (`marketing-dark` outline variant on dark) and "Get started" (`marketing`) right. Becomes sticky with `--ink-900` background on scroll.
- Small eyebrow chips above section titles: `--accent-100` pill with a 16 px icon and 13 px label (e.g. "How it works").
- Sections separated by 120 px. Section titles centered, `--mkt-h2`, with a one-line `--mkt-lead` under them in `--ink-600`, max 640 px wide.
- Product screenshots of the real Ajian Labs app (build the screens first, then screenshot them) inside a simple browser frame with `--radius-xl`. Never fake dashboards with filler data that doesn't match the app.
- Feature rows: text left (title `--mkt-h3`, paragraph, 3 checklist rows in `--ink-100` rounded boxes with a `check-circle` icon, one `marketing-dark` button) and screenshot right, alternating.
- Feature card grid (3 columns): `--ink-100`/50% fill cards, `--radius-lg`, centered icon tile, title, two lines, secondary pill button "Learn more".

## 28. Accessibility and build checklist
Items about visual details apply only to new additions; never restyle existing screens to satisfy them. Before you finish, confirm each item and report it in your response:
- [ ] The existing UI looks the same as before: no layout, style or component changes.
- [ ] Design system reported as found or extracted (and `DESIGN_SYSTEM.md` written if extracted).
- [ ] Every addition uses existing tokens and components.
- [ ] Every existing clickable element now does what this document says.
- [ ] Every screen ID in Section 9 exists and is reachable from the navigation or a flow.
- [ ] Every list/table/widget has loading, empty, error and populated states.
- [ ] One primary button per view.
- [ ] No banned visual, motion or copy patterns from Section 0.6.
- [ ] Text contrast at least 4.5:1 (body) and 3:1 (large text, icons).
- [ ] Every icon-only button has an `aria-label` and tooltip.
- [ ] Full keyboard support: tab order follows layout, `Esc` closes overlays, focus returns to the trigger.
- [ ] Touch targets at least 44 × 44 px on mobile.
- [ ] Works at 1440, 1024 and 390 px.
- [ ] Click budgets in Section 8.1 are met.
- [ ] "Gaps I filled", "New screens and components" and "Suggestions (not built)" lists are included in your response.
