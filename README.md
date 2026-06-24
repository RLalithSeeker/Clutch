# Clutch: The Last-Minute Life Saver

Clutch is an AI-powered productivity companion that proactively assists users in planning, prioritizing, and completing tasks before deadlines are missed. It moves beyond passive reminders to help users take meaningful action.

## Solution Overview
**Clutch** is an AI productivity companion that escalates from reminding you to *doing the task for you* as a deadline approaches. Every task carries a live **panic score** computed from time left vs effort left, importance, and your completion history. 

As the score rises, Clutch raises its intervention level — it does progressively more FOR the user instead of just notifying louder:
- **Calm** → Tracked quietly
- **Nudge** → Reminder + reprioritize
- **Plan** → Auto-breaks the task into timed micro-steps
- **Assist** → Drafts the actual deliverable (email, essay outline, prep sheet, form)
- **RESCUE** (last hours) → Full-screen focus mode: the single next action + an AI draft ready to finish, with a proactive notification.

Unlike scheduling tools that only organize, Clutch removes the activation barrier by producing the first 80% of the work so you can ship before the deadline.

## Key Features
- **Brain-dump intake**: Free text (and voice) parsed by Gemini into structured tasks (title, deadline, effort estimate, importance).
- **Triage board**: All tasks ranked by a live panic score (recomputed continuously), color-coded from calm to critical.
- **Break it down**: One tap → Gemini returns 3–6 concrete micro-steps with time estimates.
- **Do it for me**: One tap → Gemini drafts the actual deliverable; you review and ship.
- **Rescue Mode**: Full-screen, distraction-free focus view with the next action, the AI draft, and a countdown.
- **Proactive escalation**: A notification fires when a task crosses into assist/rescue — the companion reaches out first.
- **Human-in-the-loop**: Drafts are always reviewed before sending (no blind automation).

## Technologies Used
- **Google AI Studio** — Core build and deployment environment.
- **Gemini API (gemini-2.5-flash)** — Task parsing, prioritization reasoning, micro-step generation, and deliverable drafting.
- **React + Tailwind CSS** — Frontend UI.
- **Browser Web Speech API** — Voice intake.
- **Vite & Node.js/Express** — Backend server and bundling.
- **SQLite** — Local task persistence.

## Running Locally
1. Clone this repository.
2. Run `npm install` to install all dependencies.
3. Rename `.env.example` to `.env` and add your **Google Gemini API Key**.
4. Run `npm run dev` to start the local server.
5. Open your browser to `http://localhost:3000`.

---
*Built for the BlockseBlock Hackathon (June 2026).*
