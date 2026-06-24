# Problem Statement Selected
The Last-Minute Life Saver — build an AI-powered productivity companion that proactively assists users in planning, prioritizing, and completing tasks before deadlines are missed, moving beyond passive reminders to help users take meaningful action.

## Solution Overview
**Clutch** is an AI productivity companion that escalates from reminding you to doing the task for you as a deadline approaches. Every task carries a live panic score computed from time left vs effort left, importance, and the user's completion history.

As the score rises, Clutch raises its intervention level — it does progressively more FOR the user instead of just notifying louder:
- **calm** → tracked quietly
- **nudge** → reminder + reprioritize
- **plan** → auto-breaks the task into timed micro-steps
- **assist** → drafts the actual deliverable (email, essay outline, prep sheet, form)
- **RESCUE (last hours)** → full-screen focus mode: the single next action + an AI draft ready to finish, with a proactive notification.

Unlike scheduling tools (Motion, Reclaim, Notion AI) that only organize, Clutch removes the activation barrier by producing the first 80% of the work so the user ships before the deadline.

## Key Features
- **Brain-dump intake:** free text (and voice) parsed by Gemini into structured tasks {title, deadline, effort estimate, importance}.
- **Triage board:** all tasks ranked by a live panic score (recomputed continuously), color-coded calm → warning → critical.
- **Break it down:** one tap → Gemini returns 3–6 concrete micro-steps with time estimates.
- **Do it for me:** one tap → Gemini drafts the actual deliverable; user reviews + ships.
- **Rescue Mode:** full-screen, distraction-free focus view with the next action, the AI draft, and a countdown.
- **Proactive escalation:** a notification fires when a task crosses into assist/rescue — the companion reaches out first.
- **Human-in-the-loop:** drafts are always reviewed before sending (no blind automation).

## Technologies Used
- **Google AI Studio** (core build + deployment tool)
- **Gemini API (gemini-2.5-flash)** for task parsing, prioritization reasoning, micro-step generation, and deliverable drafting
- **Front end** generated/edited in AI Studio (React + Tailwind)
- **Deployed** on Google Cloud Run via AI Studio's deploy flow
- **Browser Web Speech API** for voice intake

## Google Technologies Utilized
- **Google AI Studio** — primary environment to build, iterate, and deploy the app.
- **Gemini API** — all AI reasoning: intake parsing, prioritization, planning, drafting.
- **Google Cloud Run** — hosting the deployed, publicly accessible app.
- **Google Calendar API** (stretch) — two-way sync of time-blocks for scheduled steps.
- **Google Identity / Sign-in with Google** (stretch) — user accounts.
