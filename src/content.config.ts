import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const sourceSchema = z.object({
  title: z.string(),
  authors: z.string(),
  journal: z.string(),
  year: z.number(),
  url: z.string().url(),
  doi: z.string().optional(),
  arxiv: z.string().optional(),
  bibtex: z.string().optional(),
});

const captureSpecsSchema = z.object({
  target: z.string(),
  coordinates: z.string().optional(),
  telescope: z.string(),
  camera: z.string(),
  exposure: z.string(),
  filters: z.string().optional(),
  bortle: z.string().optional(),
  location: z.string().optional(),
});

const articleThemeSchema = z.object({
  mode: z.enum(['dark', 'light']).default('dark'),
  heroLayout: z.enum(['cinematic', 'split', 'minimal']).default('cinematic'),
  autoFromImage: z.boolean().default(true),
  accent: z.string().optional(),
  background: z.string().optional(),
  surface: z.string().optional(),
  fontStyle: z.enum(['editorial', 'modern']).default('editorial'),
});

const mindGraphSchema = z.object({
  central: z.string(),
  subtitle: z.string().optional(),
  branches: z.array(
    z.object({
      title: z.string(),
      color: z.string().default('#fbbf24'),
      nodes: z.array(z.string()),
    })
  ),
});

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    description: z.string(),
    publishedAt: z.coerce.date(),
    category: z.enum(['research', 'sky-events', 'captures', 'news']),
    evidenceLevel: z
      .enum(['peer-reviewed', 'preprint', 'observatory', 'field-capture'])
      .default('peer-reviewed'),
    readingTime: z.string().default('5 min read'),
    featured: z.boolean().default(false),
    image: z.string(),
    imageCaption: z.string().optional(),
    imageCredit: z.string().optional(),
    imageSourceUrl: z.string().url().optional(),
    articleTheme: articleThemeSchema.default({
      mode: 'dark',
      heroLayout: 'cinematic',
      autoFromImage: true,
      fontStyle: 'editorial',
    }),
    mindGraph: mindGraphSchema.optional(),
    tags: z.array(z.string()).default([]),
    keyTakeaways: z.array(z.string()).default([]),
    captureSpecs: captureSpecsSchema.optional(),
    sources: z.array(sourceSchema).default([]),
  }),
});

export const collections = { articles };
