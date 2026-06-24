<div align="center">
  <h1>🚀 Clutch: The Last-Minute Life Saver</h1>
  <p><i>An AI-powered productivity companion that doesn't just remind you to work—it does the work for you.</i></p>
</div>

---

## 🌟 The Problem
Traditional task managers are passive. They send you a notification, and then wait for you to do the hard part. When deadlines loom, users experience "activation paralysis"—the blank page syndrome. Passive reminders aren't enough; users need active intervention.

## 💡 The Solution
**Clutch** is a revolutionary AI productivity companion that escalates from tracking your work to **doing the work for you** as a deadline approaches. 

Every task carries a live, dynamically computed **Panic Score**—a proprietary algorithm balancing time remaining, effort required, importance, and user history. As the score rises, Clutch raises its intervention level:
- 🟢 **Calm** → Tracked quietly
- 🟡 **Nudge** → Reminder + Reprioritize
- 🟠 **Plan** → Auto-breaks the task into timed micro-steps
- 🔴 **Assist** → Drafts the actual deliverable (email, essay outline, prep sheet)
- 🚨 **RESCUE (Critical)** → Locks the user into a full-screen focus mode with a pre-written AI draft ready to finish.

Unlike Notion AI or standard to-do lists that only organize, Clutch removes the activation barrier by producing the first 80% of the work so you ship *before* the deadline.

---

## 🔥 Key Features That Set Us Apart

### 🎙️ Continuous Voice Brain-Dump
Stop typing. Clutch features a frictionless, native browser Web Speech API integration. Tap the mic once, and it continuously listens and streams your raw thoughts—never cutting you off.

### 🧠 Gemini-Powered Triage & Parsing
Clutch sends your raw brain-dumps to **Gemini 2.5 Flash**, which intelligently extracts the task title, infers the deadline, predicts the effort required, and sets an importance rating automatically. 

### 🧩 "Break It Down" & "Do It For Me"
At the tap of a button, Gemini breaks massive projects into 3-6 actionable, timed micro-steps. If the deadline is critical, the **Do It For Me** engine literally writes the first draft of your deliverable so you don't have to start from scratch.

### 🌐 Cross-Platform Chrome Extension
Clutch doesn't just live in a tab. We built a companion **Chrome Extension** that syncs your active tasks directly into your browser via `chrome.storage.local`. Your panic scores and next actions follow you across the web.

### 🛡️ Fail-Safe Offline Mode
We built Clutch to be bulletproof. If the Gemini API is rate-limited or the network drops, Clutch's resilient offline fallback engine seamlessly intercepts the failure and manually processes your tasks locally without throwing errors or losing data.

### 🎯 Rescue Mode
When a task hits a critical panic threshold (Panic Score > 88), Clutch automatically hijacks your dashboard into **Rescue Mode**: a distraction-free, full-screen focus environment showing only your next micro-step and a countdown timer. 

---

## 🛠️ Architecture & Technologies Used

- **Google AI Studio**: Core environment used to build, iterate, tune prompts, and deploy the application.
- **Gemini API (gemini-2.5-flash)**: The brains behind all reasoning—intake parsing, prioritization, planning, and drafting.
- **React + Tailwind CSS + Framer Motion**: A buttery-smooth, dynamic, state-driven frontend with beautiful glassmorphism and micro-animations.
- **Node.js + Express**: Custom backend server routing requests securely to Google AI Studio.
- **SQLite (better-sqlite3)**: Blazing-fast local task persistence, capable of handling 2k+ req/sec during our stress tests.
- **Chrome Extension API**: Background service workers and popup UI for cross-browser synchronization.
- **Browser Web Speech API**: Native audio transcription.
- **Google Cloud Run**: Hosting the deployed, publicly accessible application.

---

*Built for the BlockseBlock Hackathon (June 2026).*
