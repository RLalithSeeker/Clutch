import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import cors from 'cors';
import Database from 'better-sqlite3';

const db = new Database('tasks.db');
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT,
    notes TEXT,
    deadline TEXT,
    effortMins INTEGER,
    importance INTEGER,
    progress REAL,
    microSteps TEXT,
    draft TEXT,
    createdAt TEXT
  )
`);

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.API_KEY || process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY is missing");
    }
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
}

async function generateWithRetry(ai: GoogleGenAI, request: any, maxRetries = 4) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      if (i >= 2 && request.model === 'gemini-2.5-flash') {
        request.model = 'gemini-2.0-flash';
      }
      return await ai.models.generateContent(request);
    } catch (e: any) {
      if (i === maxRetries - 1) throw e;
      const msg = e.message || String(e);
      const isRetryable = msg.includes('503') || msg.includes('429') || msg.includes('UNAVAILABLE') || msg.includes('high demand') || msg.includes('temporarily') || msg.includes('overloaded');
      if (!isRetryable) throw e;
      console.warn(`Gemini API error (retrying ${i + 1}/${maxRetries}):`, msg);
      await new Promise(resolve => setTimeout(resolve, 2000 * Math.pow(2, i)));
    }
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(cors());

  app.get('/api/tasks', (req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM tasks').all() as any[];
      const tasks = rows.map(r => ({
        ...r,
        microSteps: r.microSteps ? JSON.parse(r.microSteps) : undefined
      }));
      res.json(tasks);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/tasks', (req, res) => {
    try {
      const t = req.body;
      const stmt = db.prepare(`
        INSERT INTO tasks (id, title, notes, deadline, effortMins, importance, progress, microSteps, draft, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      stmt.run(
        t.id, t.title, t.notes || '', t.deadline, t.effortMins, t.importance, t.progress,
        t.microSteps ? JSON.stringify(t.microSteps) : null,
        t.draft || null,
        t.createdAt
      );
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.put('/api/tasks/:id', (req, res) => {
    try {
      const id = req.params.id;
      const t = req.body;
      const sets: string[] = [];
      const values: any[] = [];
      
      for (const [key, val] of Object.entries(t)) {
        if (key === 'id') continue;
        sets.push(`${key} = ?`);
        values.push(key === 'microSteps' ? JSON.stringify(val) : val);
      }
      
      if (sets.length > 0) {
        values.push(id);
        db.prepare(`UPDATE tasks SET ${sets.join(', ')} WHERE id = ?`).run(...values);
      }
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete('/api/tasks/:id', (req, res) => {
    try {
      db.prepare('DELETE FROM tasks WHERE id = ?').run(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/parseBrainDump', async (req, res) => {
    try {
      const { text, isoNow } = req.body;
      const ai = getAi();
      const response = await generateWithRetry(ai, {
        model: 'gemini-2.5-flash',
        contents: `You turn a person's messy brain-dump into structured tasks. Today is ${isoNow}.
For each distinct task in the text, extract a short title, a realistic deadline as an ISO
datetime (resolve relative words like "tomorrow 9am", "Friday", "in 2 hours" against today),
an effort estimate in minutes, and an importance 1-5 (5 = highest stakes). If a deadline is
missing, assume end of today. Be realistic about effort. Return ONLY JSON.

CRITICAL INSTRUCTIONS:
- Do NOT use ANY markdown formatting in the title or notes (no asterisks **, no bold, no hashes).

TEXT:
${text}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                deadline: { type: Type.STRING },
                effortMins: { type: Type.NUMBER },
                importance: { type: Type.NUMBER }
              },
              required: ["title", "deadline", "effortMins", "importance"],
            }
          }
        }
      });
      res.json({ result: response.text });
    } catch(e: any) {
      console.error("API error", e);
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/breakDownTask', async (req, res) => {
    try {
      const { title, notes, deadline, effortMins } = req.body;
      const ai = getAi();
      const response = await generateWithRetry(ai, {
        model: 'gemini-2.5-flash',
        contents: `Break this task into 3-6 small, concrete, do-able steps a person can knock out under time
pressure. Each step has a short imperative text and an estimate in minutes. Total roughly
matches ${effortMins} minutes. Return ONLY JSON.

CRITICAL INSTRUCTIONS:
- Do NOT use ANY markdown formatting in the text field (no asterisks **, no bold, no hashes).
- Give plain, direct, human text (e.g., "Write the introduction paragraph").

TASK: ${title}
NOTES: ${notes || 'None'}
DEADLINE: ${deadline}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
             type: Type.OBJECT,
             properties: {
               steps: {
                 type: Type.ARRAY,
                 items: {
                   type: Type.OBJECT,
                   properties: {
                     text: { type: Type.STRING },
                     minutes: { type: Type.NUMBER },
                   },
                   required: ["text", "minutes"]
                 }
               }
             },
             required: ["steps"]
          }
        }
      });
      res.json({ result: response.text });
    } catch(e: any) {
      console.error("API error", e);
      res.status(500).json({ error: e.message });
    }
  });

  app.post('/api/draftDeliverable', async (req, res) => {
    try {
      const { title, notes, deadline } = req.body;
      const ai = getAi();
      const response = await generateWithRetry(ai, {
        model: 'gemini-2.5-flash',
        contents: `The user is about to miss this deadline and needs a head start. Produce the actual
deliverable they can finish in a couple of minutes — not advice about it. Infer the format
from the task. 

CRITICAL INSTRUCTIONS (HUMANIZE THE OUTPUT):
- DO NOT output any markdown formatting (NO asterisks **, NO hashes #, NO bullet lists starting with *, NO bold text).
- Act like a human rushing to write a draft. Use a direct, natural tone.
- Give a plain text, direct, copy-pasteable draft. No AI preamble, no "Here is your draft", no meta-commentary.
- Just output the pure content as if the user typed it themselves in a plain text editor.

TASK: ${title}
NOTES: ${notes || 'None'}
DEADLINE: ${deadline}`
      });
      res.json({ result: response.text });
    } catch(e: any) {
      console.error("API error", e);
      res.status(500).json({ error: e.message });
    }
  });



  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
