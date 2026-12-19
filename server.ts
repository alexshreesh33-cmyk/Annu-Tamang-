import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { MEDIA_ASSETS } from './src/data/assets';
import { buildStandaloneWebsiteHtml } from './src/utils/exportEngine';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const ASSET_DIR = path.resolve(__dirname, 'public', 'assets', 'aistudio');
const SRC_IMAGES_DIR = path.resolve(__dirname, 'src', 'assets', 'images');

function resolveAssetFilePath(asset: { url: string; filename: string }): string | null {
  const baseDir = asset.url.startsWith('/src/assets/images/') ? SRC_IMAGES_DIR : ASSET_DIR;
  const candidate = path.resolve(baseDir, path.basename(asset.filename));
  if (!candidate.startsWith(baseDir) || !fs.existsSync(candidate)) return null;
  return candidate;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function resolveMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webp') return 'image/webp';
  return 'application/octet-stream';
}

function parseApiError(error: unknown): { status: number; message: string } {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('PERMISSION_DENIED') || msg.includes('403') || msg.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets.',
    };
  }
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
    return {
      status: 429,
      message: 'AI quota reached. Please try again in a moment or upgrade your key in Settings > Secrets.',
    };
  }
  return {
    status: 500,
    message: msg || 'AI service encountered an error. Please try again.',
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '6mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Magic Write & Captions AI (English / Nepali)
  app.post('/api/ai/magic-write', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const topic = String(req.body?.topic ?? '').trim();
    const tone = String(req.body?.tone ?? 'Editorial Luxury').trim();
    const language = String(req.body?.language ?? 'English & Nepali').trim();
    if (!topic) {
      res.status(400).json({ error: 'Please enter a topic or prompt.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a creative copy director for the portfolio brand of ALEX SHREESH and ANNU TAMANG. Return crisp, high-craft headlines, sublines, and captions tailored for poster designs and social cards. Never use clichés or hashtags.',
        input: `Write copy options for: "${topic}". Tone: ${tone}. Language: ${language}. Include natural references to Alex Shreesh and Annu Tamang when fitting.`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: { type: 'string' },
              subheadline: { type: 'string' },
              options: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string' },
                    text: { type: 'string' },
                  },
                  required: ['label', 'text'],
                },
              },
            },
            required: ['headline', 'subheadline', 'options'],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 2. AI Palette & Mood Stylist
  app.post('/api/ai/palette', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const mood = String(req.body?.mood ?? '').trim();
    if (!mood) {
      res.status(400).json({ error: 'Please describe a mood or style.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a senior visual designer and colorist. Return a refined 5-color hex palette, a CSS linear-gradient backdrop, and a recommended font pairing style ("display", "serif", or "sans") with high WCAG contrast.',
        input: `Create a cohesive trending color theme for: "${mood}".`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              themeName: { type: 'string' },
              rationale: { type: 'string' },
              backgroundColor: { type: 'string' },
              accentColor: { type: 'string' },
              textColor: { type: 'string' },
              swatches: { type: 'array', items: { type: 'string' } },
              gradient: { type: 'string' },
              recommendedFont: { type: 'string', enum: ['display', 'serif', 'sans'] },
            },
            required: [
              'themeName',
              'rationale',
              'backgroundColor',
              'accentColor',
              'textColor',
              'swatches',
              'gradient',
              'recommendedFont',
            ],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 3. AI Photo Director (Multimodal Vision Analysis on Selected Asset)
  app.post('/api/ai/analyze-image', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const assetId = String(req.body?.assetId ?? '').trim();
    const asset = MEDIA_ASSETS.find((a) => a.id === assetId && a.type === 'image');
    if (!asset) {
      res.status(400).json({ error: 'Please select a valid photo or logo asset to analyze.' });
      return;
    }

    const safeFilePath = resolveAssetFilePath(asset);
    if (!safeFilePath) {
      res.status(404).json({ error: 'Asset file could not be read on server.' });
      return;
    }

    try {
      const bytes = fs.readFileSync(safeFilePath);
      const base64 = bytes.toString('base64');
      const mimeType = resolveMimeType(asset.filename);

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a creative director analyzing studio photography and brand logos for Alex Shreesh and Annu Tamang. Provide concise art direction, a suggested poster title, and numeric CSS filter settings (brightness 85-125, contrast 90-135, saturate 0-140, sepia 0-40).',
        input: [
          { type: 'image', mime_type: mimeType, data: base64 },
          {
            type: 'text',
            text: `Analyze "${asset.title}" and recommend a poster title, concise critique (2 sentences), and color grading preset.`,
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              suggestedTitle: { type: 'string' },
              critique: { type: 'string' },
              moodTag: { type: 'string' },
              filters: {
                type: 'object',
                properties: {
                  brightness: { type: 'number' },
                  contrast: { type: 'number' },
                  saturate: { type: 'number' },
                  sepia: { type: 'number' },
                },
                required: ['brightness', 'contrast', 'saturate', 'sepia'],
              },
            },
            required: ['suggestedTitle', 'critique', 'moodTag', 'filters'],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 4. AI Layout Composer (Builds a complete poster recipe from a prompt)
  app.post('/api/ai/compose-layout', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const prompt = String(req.body?.prompt ?? '').trim();
    if (!prompt) {
      res.status(400).json({ error: 'Please describe the poster layout you want.' });
      return;
    }

    const allowedImageIds = MEDIA_ASSETS.filter((a) => a.type === 'image').map((a) => a.id);
    const allowedVideoIds = MEDIA_ASSETS.filter((a) => a.type === 'video').map((a) => a.id);

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction: `You are a Canva-style layout architect for ALEX SHREESH and ANNU TAMANG. Return a design composition selecting only from these asset IDs. Photos/Logos: ${allowedImageIds.join(', ')}. Videos: ${allowedVideoIds.join(', ')}.`,
        input: `Compose a trending editorial poster for: "${prompt}".`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              kicker: { type: 'string' },
              headline: { type: 'string' },
              subline: { type: 'string' },
              aspect: { type: 'string', enum: ['16:9', '1:1', '4:5', '9:16'] },
              backgroundColor: { type: 'string' },
              accentColor: { type: 'string' },
              textColor: { type: 'string' },
              primaryImageId: { type: 'string' },
              logoAssetId: { type: 'string' },
              useVideoBackdrop: { type: 'boolean' },
              videoId: { type: 'string' },
              animation: { type: 'string', enum: ['fadeUp', 'float', 'zoomDrift', 'blurIn'] },
            },
            required: [
              'title',
              'kicker',
              'headline',
              'subline',
              'aspect',
              'backgroundColor',
              'accentColor',
              'textColor',
              'primaryImageId',
              'logoAssetId',
              'useVideoBackdrop',
              'videoId',
              'animation',
            ],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 5. AI Bilingual Translator (English <-> Romanized Nepali <-> Devanagari Nepali)
  app.post('/api/ai/translate', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const text = String(req.body?.text ?? '').trim();
    const targetLanguage = String(req.body?.targetLanguage ?? 'Nepali (Devanagari)').trim();
    if (!text) {
      res.status(400).json({ error: 'Please provide text to translate.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a fluent English and Nepali translator. Preserve proper names like ALEX SHREESH and ANNU TAMANG cleanly. Output concise poetic design copy.',
        input: `Translate into ${targetLanguage}: "${text}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translatedText: { type: 'string' },
              language: { type: 'string' },
            },
            required: ['translatedText', 'language'],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // 6. AI Short Video Reel Hook & Scene Script Generator
  app.post('/api/ai/reel-script', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const topic = String(req.body?.topic ?? '').trim();
    if (!topic) {
      res.status(400).json({ error: 'Please describe your short video idea.' });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a short-video film director creating 15-second vertical reel concepts set around Pokhara, Nepal for ALEX SHREESH and ANNU TAMANG. Provide a punchy hook title, a concise caption, and 3 timed camera shots.',
        input: `Plan a short video reel for: "${topic}".`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              hookTitle: { type: 'string' },
              caption: { type: 'string' },
              scenes: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    time: { type: 'string' },
                    shot: { type: 'string' },
                  },
                  required: ['time', 'shot'],
                },
              },
            },
            required: ['hookTitle', 'caption', 'scenes'],
          },
        },
      });
      const raw = interaction.output_text?.trim() || '{}';
      res.json(JSON.parse(raw));
    } catch (error) {
      const parsed = parseApiError(error);
      res.status(parsed.status).json({ error: parsed.message });
    }
  });

  // Standalone HTML Website Download Endpoint (optionally embeds photos/logos as data URIs for 100% offline viewing)
  app.post('/api/export-site', (req: Request, res: Response) => {
    const mode = req.body?.mode === 'embedded' ? 'embedded' : 'compact';
    const siteTitle = String(req.body?.siteTitle ?? 'Alex Shreesh & Annu Tamang');
    const tagline = String(
      req.body?.tagline ?? 'Curated Portraits, Signature Logos & Motion Archive',
    );
    const accentColor = String(req.body?.accentColor ?? '#E2A44D');
    const posterDataUrl =
      typeof req.body?.posterDataUrl === 'string' && req.body.posterDataUrl.startsWith('data:image/')
        ? req.body.posterDataUrl
        : undefined;

    const urlMap: Record<string, string> = {};
    if (mode === 'embedded') {
      for (const asset of MEDIA_ASSETS) {
        if (asset.type === 'video') continue; // keep file size fast & openable offline
        const safePath = resolveAssetFilePath(asset);
        if (safePath) {
          const data = fs.readFileSync(safePath).toString('base64');
          urlMap[asset.id] = `data:${resolveMimeType(asset.filename)};base64,${data}`;
        }
      }
    } else {
      const origin = `${req.protocol}://${req.get('host')}`;
      for (const asset of MEDIA_ASSETS) {
        urlMap[asset.id] = `${origin}${asset.url}`;
      }
    }

    const html = buildStandaloneWebsiteHtml({
      siteTitle,
      tagline,
      accentColor,
      posterDataUrl,
      assets: mode === 'embedded' ? MEDIA_ASSETS.filter((a) => a.type === 'image') : MEDIA_ASSETS,
      urlMap,
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="alex-shreesh-annu-tamang-${mode}.html"`,
    );
    res.send(html);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
