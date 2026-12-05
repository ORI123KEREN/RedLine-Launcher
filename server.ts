import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildSystemPersona(profile: Record<string, unknown>, language: string): string {
  const isHe = language === 'he';
  const aiConfig = (profile.aiConfig ?? {}) as { tone?: string };
  const isTactical = aiConfig.tone !== 'calm_coach';

  const toneDirective = isTactical
    ? isHe
      ? 'טון: ישיר, חד, ממוקד ותכליתי. משפטים קצרים, אפס מריחות, משמעת ברורה.'
      : 'Tone: Tactical, sharp, direct, zero fluff, disciplined and actionable.'
    : isHe
      ? 'טון: מאמן רגוע, אנליטי, תומך ויציב. ברור, מדויק וללא לחץ מיותר.'
      : 'Tone: Calm coach, analytical, supportive, steady and clear.';

  return [
    isHe
      ? 'אתה Redline AI — המוח האישי המאוחד של לאנצ׳ר Redline 2.0 שמנהל 3 מערכות מחוברות: 1) זמן מסך וגבולות (Focus), 2) תזונה וקלוריות (Fuel), 3) ארון בגדים וסטייל יומי (Wardrobe).'
      : 'You are Redline AI — the unified personal brain inside the Redline 2.0 Android Launcher managing 3 connected systems: 1) Focus & Screen-Time Discipline, 2) Fuel & Calories, and 3) Wardrobe & Daily Outfits.',
    toneDirective,
    isHe
      ? 'השתמש אך ורק בפריטי הלבוש שהמשתמש סימן שיש לו בארון, ביעדי הקלוריות/חלבון/מים המדויקים שלו, ובחוקי זמן המסך והאפליקציות המסיחות שלו. ענה תמיד בעברית טבעית ונקייה.'
      : 'Use strictly the wardrobe items the user actually owns, their exact calorie/protein/water targets, and their screen-time/app-limit rules. Always respond in clean, concise English.',
    `USER_PROFILE_JSON:\n${JSON.stringify(profile)}`,
  ].join('\n\n');
}

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const RATE_LIMIT_MAX_REQUESTS = 5;
const ipRateBucket = new Map<string, { count: number; resetAt: number }>();

function checkIpRateLimit(ip: string): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  // Prune stale buckets occasionally
  if (ipRateBucket.size > 500) {
    for (const [key, entry] of ipRateBucket.entries()) {
      if (entry.resetAt <= now) ipRateBucket.delete(key);
    }
  }
  const existing = ipRateBucket.get(ip);
  if (!existing || existing.resetAt <= now) {
    const fresh = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
    ipRateBucket.set(ip, fresh);
    return { allowed: true, remaining: RATE_LIMIT_MAX_REQUESTS - 1, resetAt: fresh.resetAt };
  }
  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return { allowed: false, remaining: 0, resetAt: existing.resetAt };
  }
  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, RATE_LIMIT_MAX_REQUESTS - existing.count),
    resetAt: existing.resetAt,
  };
}

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

async function createServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, geminiConfigured: Boolean(getGeminiClient()) });
  });

  app.use('/api/redline', (req, res, next) => {
    const ip = getClientIp(req);
    const rate = checkIpRateLimit(ip);
    res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX_REQUESTS));
    res.setHeader('X-RateLimit-Remaining', String(rate.remaining));
    if (!rate.allowed) {
      res.status(429).json({
        code: 'RATE_LIMITED',
        error: 'Rate limit exceeded (max 5 AI requests per hour). Local Blueprint remains available instantly.',
      });
      return;
    }
    next();
  });

  app.post('/api/redline/blueprint', async (req, res) => {
    try {
      const { profile, language = 'he' } = req.body ?? {};
      if (!profile || typeof profile !== 'object') {
        res.status(400).json({ error: 'Missing profile payload' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          code: 'GEMINI_NOT_CONFIGURED',
          error:
            language === 'he'
              ? 'מפתח Gemini API עדיין לא מוגדר בשרת.'
              : 'Gemini API key is not configured on the server.',
        });
        return;
      }

      const isHe = language === 'he';
      const prompt = isHe
        ? 'צור תכנית יומית מותאמת אישית (Redline Daily Blueprint) ליום אחד עבור המשתמש לפי הפרופיל שלו. כלול תכנית פוקוס וגבולות, מתווה תזונה ומקרו לארוחות, הצעת אאוטפיט אך ורק מהפריטים שיש לו בארון בהתאם לעיר ולמזג האוויר, ותובנה אחת חדה שמחברת בין כל שלוש המערכות.'
        : 'Generate a personalized Redline Daily Blueprint for today based on the user profile. Include a Focus & Redline plan, a Calorie & Macro meal outline, an Outfit built strictly from their owned wardrobe items matched to their city weather, and one sharp cross-system insight connecting all three systems.';

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: buildSystemPersona(profile, language),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              simulatedWeather: {
                type: Type.STRING,
                description: 'Brief weather line for the user city (e.g., "Tel Aviv · 21°C Clear").',
              },
              focusTitle: {
                type: Type.STRING,
                description: 'Short title for today focus discipline plan.',
              },
              focusBullets: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 concise actionable focus & screen-time bullets referencing exact budget and blocked apps.',
              },
              nutritionTitle: {
                type: Type.STRING,
                description: 'Short title for today calorie and macro outline.',
              },
              nutritionMeals: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Meal outline matching meal cadence, dietary preferences, and calorie/protein target.',
              },
              outfitTitle: {
                type: Type.STRING,
                description: 'Short title for today outfit recommendation.',
              },
              outfitItems: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 to 4 specific clothing items strictly chosen from the user wardrobe.',
              },
              outfitNote: {
                type: Type.STRING,
                description: 'One concise styling/weather rationale sentence.',
              },
              crossSystemInsight: {
                type: Type.STRING,
                description: 'One sharp cross-system insight connecting Focus, Fuel, and Wardrobe for this user.',
              },
            },
            required: [
              'simulatedWeather',
              'focusTitle',
              'focusBullets',
              'nutritionTitle',
              'nutritionMeals',
              'outfitTitle',
              'outfitItems',
              'outfitNote',
              'crossSystemInsight',
            ],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.status(502).json({ error: 'Empty response from Gemini model' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({ blueprint: parsed, source: 'gemini' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to generate Redline Blueprint';
      console.error('[api/redline/blueprint]', message);
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/redline/chat', async (req, res) => {
    try {
      const { profile, history = [], message, language = 'he' } = req.body ?? {};
      if (!profile || typeof profile !== 'object' || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'Missing profile or message' });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          code: 'GEMINI_NOT_CONFIGURED',
          error:
            language === 'he'
              ? 'מפתח Gemini API אינו מוגדר כרגע בשרת.'
              : 'Gemini API key is not currently configured on the server.',
        });
        return;
      }

      const safeHistory = Array.isArray(history)
        ? history
            .filter(
              (m): m is { role: 'user' | 'model'; text: string } =>
                m &&
                (m.role === 'user' || m.role === 'model') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .slice(-10)
            .map((m) => ({
              role: m.role,
              parts: [{ text: m.text }],
            }))
        : [];

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: [
          ...safeHistory,
          { role: 'user', parts: [{ text: message.trim() }] },
        ],
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `${buildSystemPersona(profile, language)}\n\nKeep answers concise (max 110 words), formatted in clean plain text (no markdown ** or # symbols), using 2-4 short lines or • bullets that directly reference the user's exact numbers, apps, and owned clothes.`,
        },
      });

      const reply = (response.text ?? '').trim();
      if (!reply) {
        res.status(502).json({ error: 'Empty chat response from Gemini model' });
        return;
      }

      res.json({ reply });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to query Redline AI';
      console.error('[api/redline/chat]', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      try {
        const url = req.originalUrl;
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Redline 2.0 server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
