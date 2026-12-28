import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';
import {
  constantTimeEqualString,
  createRateLimiter,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './auth-utils.ts';
import {
  buildAnalyticsSummary,
  detectImageExtension,
  generateId,
  getPublicPortfolioData,
  makeUniqueSlug,
  readDb,
  resolveSafeUploadPath,
  UPLOADS_DIR,
  writeDb,
} from './store.ts';
import { estimateReadingTime, sanitizeUrl } from '../src/lib/markdown.ts';
import type { GitHubProfileResponse, GitHubRepo } from '../src/types/portfolio.ts';

dotenv.config();

const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const ENV_ADMIN_EMAIL = process.env.ADMIN_EMAIL?.trim() || 'sagorroy3188@gmail.com';
const ENV_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD?.trim() || '';

const loginLimiter = createRateLimiter(8, 15 * 60 * 1000); // 8 attempts per 15 min
const contactLimiter = createRateLimiter(5, 10 * 60 * 1000); // 5 messages per 10 min

interface AuthenticatedRequest extends Request {
  admin?: SessionPayload;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function safeOptionalUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return sanitizeUrl(trimmed) ?? '';
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifySessionToken(token, SESSION_SECRET);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  req.admin = payload;
  next();
}

function stringListSchema(maxItems = 30) {
  return z.array(z.string().trim().min(1).max(300)).max(maxItems);
}

const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  professionalTitle: z.string().trim().min(2).max(200),
  typingRoles: z.array(z.string().trim().min(2).max(80)).min(1).max(8),
  heroIntro: z.string().trim().min(10).max(800),
  aboutSummary: z.string().trim().min(10).max(2000),
  aboutHighlights: z.array(z.string().trim().min(2).max(300)).max(12),
  yearsExperience: z.string().trim().min(1).max(20),
  retailShopsSupported: z.string().trim().min(1).max(20),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(40),
  location: z.string().trim().min(2).max(120),
  photoUrl: z.string().trim().max(500).default(''),
  linkedinUrl: z.string().trim().max(500).default(''),
  githubUrl: z.string().trim().max(500).default(''),
  githubUsername: z
    .string()
    .trim()
    .max(60)
    .regex(/^[a-zA-Z0-9-]*$/, 'Invalid GitHub username format.')
    .default(''),
  websiteUrl: z.string().trim().max(500).default(''),
});

const experienceSchema = z.object({
  role: z.string().trim().min(2).max(120),
  company: z.string().trim().min(2).max(160),
  companyNote: z.string().trim().max(160).optional().default(''),
  period: z.string().trim().min(2).max(80),
  location: z.string().trim().min(2).max(120),
  summary: z.string().trim().max(1000).default(''),
  responsibilities: stringListSchema(20).default([]),
  isCurrent: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const educationSchema = z.object({
  degree: z.string().trim().min(2).max(200),
  institution: z.string().trim().min(2).max(200),
  location: z.string().trim().max(120).default(''),
  gradeLabel: z.string().trim().max(40).default('CGPA'),
  gradeValue: z.string().trim().max(40).default(''),
  passingYear: z.string().trim().min(4).max(10),
  details: z.string().trim().max(1000).default(''),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const trainingSchema = z.object({
  title: z.string().trim().min(2).max(200),
  provider: z.string().trim().min(2).max(200),
  location: z.string().trim().max(120).default(''),
  duration: z.string().trim().max(60).default(''),
  year: z.string().trim().max(20).default(''),
  details: z.string().trim().max(1000).default(''),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const skillCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(400).default(''),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const skillSchema = z.object({
  categoryId: z.string().trim().min(1).max(80),
  name: z.string().trim().min(1).max(120),
  proficiencyLabel: z.enum(['', 'Beginner', 'Intermediate', 'Advanced', 'Expert']).default(''),
  proficiencyPercent: z.number().int().min(0).max(100).nullable().default(null),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const achievementSchema = z.object({
  title: z.string().trim().min(2).max(180),
  subtitle: z.string().trim().max(200).default(''),
  organization: z.string().trim().min(2).max(200),
  description: z.string().trim().min(5).max(1600),
  dateLabel: z.string().trim().max(80).default(''),
  certificateUrl: z.string().trim().max(500).default(''),
  isFeatured: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const projectSchema = z.object({
  title: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(80),
  shortDescription: z.string().trim().min(5).max(400),
  overview: z.string().trim().min(5).max(3000),
  responsibilities: stringListSchema(25).default([]),
  challenges: z.string().trim().max(1500).default(''),
  solutions: z.string().trim().max(1500).default(''),
  architectureNotes: z.string().trim().max(1500).default(''),
  technologies: stringListSchema(20).default([]),
  tags: stringListSchema(20).default([]),
  imageUrl: z.string().trim().max(500).default(''),
  galleryUrls: z.array(z.string().trim().max(500)).max(10).default([]),
  visualVariant: z
    .enum(['autopilot', 'sccm', 'network', 'ftth', 'cctv', 'biometric', 'default'])
    .default('default'),
  githubUrl: z.string().trim().max(500).default(''),
  liveUrl: z.string().trim().max(500).default(''),
  organizationContext: z.string().trim().max(200).default(''),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().int().min(0).max(1000).default(10),
});

const blogPostSchema = z.object({
  title: z.string().trim().min(3).max(200),
  excerpt: z.string().trim().min(5).max(500),
  content: z.string().trim().min(10).max(50000),
  category: z.string().trim().min(2).max(80),
  tags: stringListSchema(15).default([]),
  coverImageUrl: z.string().trim().max(500).default(''),
  status: z.enum(['draft', 'published']).default('draft'),
});

const contactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(200).optional(), // Honeypot field
});

// Simple in-memory GitHub cache (10 minutes)
let githubCache: { username: string; fetchedAt: number; data: GitHubProfileResponse } | null = null;
const GITHUB_CACHE_TTL_MS = 10 * 60 * 1000;

// In-memory visit debounce map so rapid double-mounts don't inflate totalVisits
const recentVisits = new Map<string, number>();

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Larger JSON body limit strictly for media upload route
  app.use('/api/admin/media', express.json({ limit: '8mb' }));
  app.use(express.json({ limit: '1mb' }));

  // Serve safely uploaded media assets
  app.get('/uploads/:filename', (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath || !fs.existsSync(safePath)) {
      res.status(404).send('Not found');
      return;
    }
    res.sendFile(safePath);
  });

  // SEO Endpoints
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain').send('User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: /sitemap.xml\n');
  });

  app.get('/sitemap.xml', (req, res) => {
    const db = readDb();
    const host = `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const published = db.blogPosts.filter((p) => p.status === 'published');
    const urls = [
      { loc: `${host}/`, lastmod: db.profile.updatedAt },
      ...published.map((p) => ({ loc: `${host}/#blog-${encodeURIComponent(p.slug)}`, lastmod: p.updatedAt })),
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // -------------------- PUBLIC API --------------------

  app.get('/api/portfolio', (_req, res) => {
    const db = readDb();
    res.json(getPublicPortfolioData(db));
  });

  app.post('/api/analytics/visit', (req, res) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const last = recentVisits.get(ip) || 0;
    const db = readDb();
    if (now - last > 30 * 1000) {
      db.totalVisits += 1;
      writeDb(db);
      recentVisits.set(ip, now);
    }
    res.json({ totalVisits: db.totalVisits });
  });

  app.post('/api/projects/:id/view', (req, res) => {
    const db = readDb();
    const project = db.projects.find((p) => p.id === req.params.id);
    if (!project) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    project.viewCount += 1;
    writeDb(db);
    res.json({ id: project.id, viewCount: project.viewCount });
  });

  app.post('/api/blog/:slug/view', (req, res) => {
    const db = readDb();
    const post = db.blogPosts.find((p) => p.slug === req.params.slug && p.status === 'published');
    if (!post) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    post.viewCount += 1;
    writeDb(db);
    res.json({ slug: post.slug, viewCount: post.viewCount });
  });

  app.post('/api/contact', (req, res) => {
    const ip = getClientIp(req);
    const rate = contactLimiter.check(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many messages sent. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      });
      return;
    }

    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required fields accurately.' });
      return;
    }

    // Silent honeypot rejection for automated spam bots
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      res.status(201).json({ ok: true, message: 'Message received.' });
      return;
    }

    const db = readDb();
    const entry = {
      id: generateId('msg'),
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    db.messages.unshift(entry);
    writeDb(db);

    res.status(201).json({
      ok: true,
      id: entry.id,
      message: 'Thank you for reaching out. Your message has been saved.',
    });
  });

  app.get('/api/github', async (_req, res) => {
    const db = readDb();
    const username = db.profile.githubUsername.trim();
    if (!username) {
      const unconfigured: GitHubProfileResponse = {
        configured: false,
        username: '',
        profileUrl: '',
        repos: [],
      };
      res.json(unconfigured);
      return;
    }

    if (
      githubCache &&
      githubCache.username === username &&
      Date.now() - githubCache.fetchedAt < GITHUB_CACHE_TTL_MS
    ) {
      res.json(githubCache.data);
      return;
    }

    try {
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Sagor-Chandra-Roy-Portfolio',
      };
      if (process.env.GITHUB_TOKEN?.trim()) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN.trim()}`;
      }

      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, { headers }),
        fetch(
          `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=6&type=public`,
          { headers },
        ),
      ]);

      if (userRes.status === 404) {
        const result: GitHubProfileResponse = {
          configured: true,
          username,
          profileUrl: `https://github.com/${encodeURIComponent(username)}`,
          repos: [],
          error: 'GitHub profile could not be found for this username.',
        };
        res.json(result);
        return;
      }

      if (!userRes.ok || !reposRes.ok) {
        const result: GitHubProfileResponse = {
          configured: true,
          username,
          profileUrl: `https://github.com/${encodeURIComponent(username)}`,
          repos: [],
          error: 'GitHub API is temporarily unavailable or rate-limited.',
        };
        res.json(result);
        return;
      }

      const userData = (await userRes.json()) as {
        avatar_url?: string;
        name?: string | null;
        bio?: string | null;
        public_repos?: number;
        followers?: number;
        html_url?: string;
      };
      const reposData = (await reposRes.json()) as GitHubRepo[];

      const result: GitHubProfileResponse = {
        configured: true,
        username,
        profileUrl: userData.html_url || `https://github.com/${encodeURIComponent(username)}`,
        avatarUrl: userData.avatar_url,
        name: userData.name ?? null,
        bio: userData.bio ?? null,
        publicRepos: userData.public_repos ?? reposData.length,
        followers: userData.followers ?? 0,
        repos: Array.isArray(reposData)
          ? reposData.slice(0, 6).map((r) => ({
              id: r.id,
              name: r.name,
              description: r.description,
              html_url: r.html_url,
              language: r.language,
              stargazers_count: r.stargazers_count,
              forks_count: r.forks_count,
              updated_at: r.updated_at,
            }))
          : [],
      };
      githubCache = { username, fetchedAt: Date.now(), data: result };
      res.json(result);
    } catch (err) {
      console.error('GitHub API lookup failed:', err);
      res.json({
        configured: true,
        username,
        profileUrl: `https://github.com/${encodeURIComponent(username)}`,
        repos: [],
        error: 'Unable to reach GitHub at this moment.',
      } satisfies GitHubProfileResponse);
    }
  });

  // -------------------- AUTH API --------------------

  app.get('/api/auth/status', (req, res) => {
    const db = readDb();
    const token = extractBearerToken(req);
    const verified = token ? verifySessionToken(token, SESSION_SECRET) : null;
    const envConfigured = Boolean(ENV_ADMIN_PASSWORD);
    const setupRequired = !envConfigured && !db.admin;

    res.json({
      setupRequired,
      envConfigured,
      authenticated: Boolean(verified),
      email: verified?.email || null,
    });
  });

  app.post('/api/auth/setup', (req, res) => {
    const db = readDb();
    if (ENV_ADMIN_PASSWORD || db.admin) {
      res.status(403).json({ error: 'Administrator credentials are already configured.' });
      return;
    }

    const schema = z.object({
      email: z.string().trim().email().max(160),
      password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid input.' });
      return;
    }

    db.admin = {
      email: parsed.data.email.toLowerCase(),
      passwordHash: hashPassword(parsed.data.password),
      claimedAt: new Date().toISOString(),
    };
    writeDb(db);

    const token = signSessionToken(db.admin.email, SESSION_SECRET);
    res.status(201).json({
      token,
      email: db.admin.email,
      message: 'Administrator account created and signed in.',
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const ip = getClientIp(req);
    const rate = loginLimiter.check(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many sign-in attempts. Please retry in ${rate.retryAfterSeconds} seconds.`,
      });
      return;
    }

    const schema = z.object({
      email: z.string().trim().email().max(160),
      password: z.string().min(1).max(128),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please enter a valid email and password.' });
      return;
    }

    const inputEmail = parsed.data.email.toLowerCase();
    const inputPassword = parsed.data.password;

    if (ENV_ADMIN_PASSWORD) {
      const emailOk = constantTimeEqualString(inputEmail, ENV_ADMIN_EMAIL.toLowerCase());
      const passOk = constantTimeEqualString(inputPassword, ENV_ADMIN_PASSWORD);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      loginLimiter.reset(ip);
      const token = signSessionToken(ENV_ADMIN_EMAIL.toLowerCase(), SESSION_SECRET);
      res.json({ token, email: ENV_ADMIN_EMAIL.toLowerCase() });
      return;
    }

    const db = readDb();
    if (!db.admin) {
      res.status(400).json({ error: 'Admin setup is required before signing in.' });
      return;
    }

    const emailOk = constantTimeEqualString(inputEmail, db.admin.email.toLowerCase());
    const passOk = verifyPassword(inputPassword, db.admin.passwordHash);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    loginLimiter.reset(ip);
    const token = signSessionToken(db.admin.email, SESSION_SECRET);
    res.json({ token, email: db.admin.email });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // -------------------- PROTECTED ADMIN API --------------------

  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = readDb();
    res.json({
      analytics: buildAnalyticsSummary(db),
      profile: db.profile,
      experiences: [...db.experiences].sort((a, b) => a.sortOrder - b.sortOrder),
      education: [...db.education].sort((a, b) => a.sortOrder - b.sortOrder),
      training: [...db.training].sort((a, b) => a.sortOrder - b.sortOrder),
      skillCategories: [...db.skillCategories].sort((a, b) => a.sortOrder - b.sortOrder),
      skills: [...db.skills].sort((a, b) => a.sortOrder - b.sortOrder),
      achievements: [...db.achievements].sort((a, b) => a.sortOrder - b.sortOrder),
      projects: [...db.projects].sort((a, b) => a.sortOrder - b.sortOrder),
      blogPosts: [...db.blogPosts].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      messages: [...db.messages].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      media: [...db.media].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    });
  });

  app.put('/api/admin/profile', requireAdmin, (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile data.' });
      return;
    }
    const db = readDb();
    const d = parsed.data;
    db.profile = {
      ...d,
      photoUrl: safeOptionalUrl(d.photoUrl),
      linkedinUrl: safeOptionalUrl(d.linkedinUrl),
      githubUrl: safeOptionalUrl(d.githubUrl),
      websiteUrl: safeOptionalUrl(d.websiteUrl),
      updatedAt: new Date().toISOString(),
    };
    githubCache = null; // Clear cache when username changes
    writeDb(db);
    res.json(db.profile);
  });

  // Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req, res) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const slug = makeUniqueSlug(parsed.data.title, new Set(db.projects.map((p) => p.slug)));
    const item = {
      id: generateId('proj'),
      ...parsed.data,
      slug,
      imageUrl: safeOptionalUrl(parsed.data.imageUrl),
      galleryUrls: parsed.data.galleryUrls.map(safeOptionalUrl).filter(Boolean),
      githubUrl: safeOptionalUrl(parsed.data.githubUrl),
      liveUrl: safeOptionalUrl(parsed.data.liveUrl),
      viewCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    db.projects.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const parsed = projectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid project data.' });
      return;
    }
    const db = readDb();
    const idx = db.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    const existing = db.projects[idx];
    db.projects[idx] = {
      ...existing,
      ...parsed.data,
      imageUrl: safeOptionalUrl(parsed.data.imageUrl),
      galleryUrls: parsed.data.galleryUrls.map(safeOptionalUrl).filter(Boolean),
      githubUrl: safeOptionalUrl(parsed.data.githubUrl),
      liveUrl: safeOptionalUrl(parsed.data.liveUrl),
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    res.json(db.projects[idx]);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const before = db.projects.length;
    db.projects = db.projects.filter((p) => p.id !== req.params.id);
    if (db.projects.length === before) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    writeDb(db);
    res.json({ ok: true });
  });

  // Blog CRUD
  app.post('/api/admin/blog', requireAdmin, (req, res) => {
    const parsed = blogPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const slug = makeUniqueSlug(parsed.data.title, new Set(db.blogPosts.map((p) => p.slug)));
    const post = {
      id: generateId('post'),
      ...parsed.data,
      slug,
      coverImageUrl: safeOptionalUrl(parsed.data.coverImageUrl),
      readingTimeMinutes: estimateReadingTime(parsed.data.content),
      viewCount: 0,
      publishedAt: parsed.data.status === 'published' ? now : '',
      createdAt: now,
      updatedAt: now,
    };
    db.blogPosts.unshift(post);
    writeDb(db);
    res.status(201).json(post);
  });

  app.put('/api/admin/blog/:id', requireAdmin, (req, res) => {
    const parsed = blogPostSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid article data.' });
      return;
    }
    const db = readDb();
    const idx = db.blogPosts.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    const existing = db.blogPosts[idx];
    const now = new Date().toISOString();
    const publishedAt =
      parsed.data.status === 'published' ? existing.publishedAt || now : existing.publishedAt;
    db.blogPosts[idx] = {
      ...existing,
      ...parsed.data,
      coverImageUrl: safeOptionalUrl(parsed.data.coverImageUrl),
      readingTimeMinutes: estimateReadingTime(parsed.data.content),
      publishedAt,
      updatedAt: now,
    };
    writeDb(db);
    res.json(db.blogPosts[idx]);
  });

  app.delete('/api/admin/blog/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const before = db.blogPosts.length;
    db.blogPosts = db.blogPosts.filter((p) => p.id !== req.params.id);
    if (db.blogPosts.length === before) {
      res.status(404).json({ error: 'Article not found.' });
      return;
    }
    writeDb(db);
    res.json({ ok: true });
  });

  // Skill Categories CRUD
  app.post('/api/admin/skill-categories', requireAdmin, (req, res) => {
    const parsed = skillCategorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' });
      return;
    }
    const db = readDb();
    const cat = { id: generateId('cat'), ...parsed.data };
    db.skillCategories.push(cat);
    writeDb(db);
    res.status(201).json(cat);
  });

  app.delete('/api/admin/skill-categories/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const hasSkills = db.skills.some((s) => s.categoryId === req.params.id);
    if (hasSkills) {
      res.status(400).json({ error: 'Remove or reassign skills in this category first.' });
      return;
    }
    db.skillCategories = db.skillCategories.filter((c) => c.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Skills CRUD
  app.post('/api/admin/skills', requireAdmin, (req, res) => {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
      return;
    }
    const db = readDb();
    if (!db.skillCategories.some((c) => c.id === parsed.data.categoryId)) {
      res.status(400).json({ error: 'Selected skill category does not exist.' });
      return;
    }
    const now = new Date().toISOString();
    const item = { id: generateId('sk'), ...parsed.data, createdAt: now, updatedAt: now };
    db.skills.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/skills/:id', requireAdmin, (req, res) => {
    const parsed = skillSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid skill data.' });
      return;
    }
    const db = readDb();
    const idx = db.skills.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Skill not found.' });
      return;
    }
    db.skills[idx] = {
      ...db.skills[idx],
      ...parsed.data,
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    res.json(db.skills[idx]);
  });

  app.delete('/api/admin/skills/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.skills = db.skills.filter((s) => s.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Experience CRUD
  app.post('/api/admin/experiences', requireAdmin, (req, res) => {
    const parsed = experienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid experience data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const item = { id: generateId('exp'), ...parsed.data, createdAt: now, updatedAt: now };
    db.experiences.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/experiences/:id', requireAdmin, (req, res) => {
    const parsed = experienceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid experience data.' });
      return;
    }
    const db = readDb();
    const idx = db.experiences.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Experience not found.' });
      return;
    }
    db.experiences[idx] = { ...db.experiences[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    writeDb(db);
    res.json(db.experiences[idx]);
  });

  app.delete('/api/admin/experiences/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.experiences = db.experiences.filter((e) => e.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Education CRUD
  app.post('/api/admin/education', requireAdmin, (req, res) => {
    const parsed = educationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid education data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const item = { id: generateId('edu'), ...parsed.data, createdAt: now, updatedAt: now };
    db.education.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/education/:id', requireAdmin, (req, res) => {
    const parsed = educationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid education data.' });
      return;
    }
    const db = readDb();
    const idx = db.education.findIndex((e) => e.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Education record not found.' });
      return;
    }
    db.education[idx] = { ...db.education[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    writeDb(db);
    res.json(db.education[idx]);
  });

  app.delete('/api/admin/education/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.education = db.education.filter((e) => e.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Training CRUD
  app.post('/api/admin/training', requireAdmin, (req, res) => {
    const parsed = trainingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid training data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const item = { id: generateId('tr'), ...parsed.data, createdAt: now, updatedAt: now };
    db.training.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/training/:id', requireAdmin, (req, res) => {
    const parsed = trainingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid training data.' });
      return;
    }
    const db = readDb();
    const idx = db.training.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Training record not found.' });
      return;
    }
    db.training[idx] = { ...db.training[idx], ...parsed.data, updatedAt: new Date().toISOString() };
    writeDb(db);
    res.json(db.training[idx]);
  });

  app.delete('/api/admin/training/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.training = db.training.filter((t) => t.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Achievements CRUD
  app.post('/api/admin/achievements', requireAdmin, (req, res) => {
    const parsed = achievementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid achievement data.' });
      return;
    }
    const db = readDb();
    const now = new Date().toISOString();
    const item = {
      id: generateId('ach'),
      ...parsed.data,
      certificateUrl: safeOptionalUrl(parsed.data.certificateUrl),
      createdAt: now,
      updatedAt: now,
    };
    db.achievements.push(item);
    writeDb(db);
    res.status(201).json(item);
  });

  app.put('/api/admin/achievements/:id', requireAdmin, (req, res) => {
    const parsed = achievementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid achievement data.' });
      return;
    }
    const db = readDb();
    const idx = db.achievements.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Achievement not found.' });
      return;
    }
    db.achievements[idx] = {
      ...db.achievements[idx],
      ...parsed.data,
      certificateUrl: safeOptionalUrl(parsed.data.certificateUrl),
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    res.json(db.achievements[idx]);
  });

  app.delete('/api/admin/achievements/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.achievements = db.achievements.filter((a) => a.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Contact Messages Inbox
  app.patch('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const schema = z.object({ isRead: z.boolean() });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status update.' });
      return;
    }
    const db = readDb();
    const msg = db.messages.find((m) => m.id === req.params.id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    msg.isRead = parsed.data.isRead;
    writeDb(db);
    res.json(msg);
  });

  app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
    const db = readDb();
    db.messages = db.messages.filter((m) => m.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Media Uploads (safe magic-byte validated image storage)
  app.post('/api/admin/media', requireAdmin, (req, res) => {
    const schema = z.object({
      originalName: z.string().trim().min(1).max(160),
      dataUrl: z.string().min(20).max(7_500_000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid image payload.' });
      return;
    }

    const match = parsed.data.dataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, WebP, or GIF image files are allowed.' });
      return;
    }

    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be 5 MB or smaller.' });
      return;
    }

    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Uploaded file failed image format verification.' });
      return;
    }

    if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    const filename = `${crypto.randomUUID()}${detected.ext}`;
    const targetPath = resolveSafeUploadPath(filename);
    if (!targetPath) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);

    const db = readDb();
    const asset = {
      id: generateId('media'),
      filename,
      originalName: path.basename(parsed.data.originalName).slice(0, 120),
      mimeType: detected.mime,
      sizeBytes: buffer.length,
      url: `/uploads/${filename}`,
      createdAt: new Date().toISOString(),
    };
    db.media.unshift(asset);
    writeDb(db);
    res.status(201).json(asset);
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const asset = db.media.find((m) => m.id === req.params.id);
    if (!asset) {
      res.status(404).json({ error: 'Media asset not found.' });
      return;
    }
    const safePath = resolveSafeUploadPath(asset.filename);
    if (safePath && fs.existsSync(safePath)) {
      fs.unlinkSync(safePath);
    }
    db.media = db.media.filter((m) => m.id !== req.params.id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Return 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}
