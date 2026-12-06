export interface ArticleThemeConfig {
  mode: 'dark' | 'light';
  heroLayout: 'cinematic' | 'split' | 'minimal';
  autoFromImage: boolean;
  accent?: string;
  background?: string;
  surface?: string;
  fontStyle: 'editorial' | 'modern';
}

export const DEFAULT_SITE_THEME: ArticleThemeConfig = {
  mode: 'dark',
  heroLayout: 'cinematic',
  autoFromImage: true,
  background: '#0c1424',
  surface: '#131f36',
  accent: '#60a5fa',
  fontStyle: 'editorial',
};

export const CATEGORY_LABELS: Record<string, string> = {
  research: 'Research Breakdown',
  'sky-events': 'Sky Events',
  captures: 'Captures & Data',
  news: 'Space News',
};

export const EVIDENCE_LABELS: Record<string, { label: string; desc: string }> = {
  'peer-reviewed': {
    label: 'Peer-Reviewed',
    desc: 'Published in a refereed astronomy journal',
  },
  preprint: {
    label: 'arXiv Preprint',
    desc: 'Recent preprint awaiting peer review',
  },
  observatory: {
    label: 'Observatory Release',
    desc: 'Official mission or observatory data release',
  },
  'field-capture': {
    label: 'Original Capture',
    desc: 'Original observation with acquisition metadata',
  },
};

/**
 * Builds inline CSS variable overrides for per-article frontmatter theming.
 * Tints the entire canvas, cards, borders, and highlights—never flat pitch-black.
 */
export function buildThemeStyle(theme: Partial<ArticleThemeConfig> = {}): string {
  const vars: string[] = [];
  const isLight = theme.mode === 'light';

  if (theme.background) {
    vars.push(`--bg-base: ${theme.background}`);
    vars.push(
      `--bg-base-2: color-mix(in srgb, ${theme.background} 82%, ${theme.accent ?? (isLight ? '#d6d3d1' : '#ffffff')})`
    );
  }
  if (theme.surface) {
    vars.push(`--bg-surface: ${theme.surface}`);
  } else if (theme.background) {
    vars.push(
      isLight
        ? `--bg-surface: #ffffff`
        : `--bg-surface: color-mix(in srgb, ${theme.background} 86%, #ffffff)`
    );
  }
  if (theme.accent) {
    vars.push(`--accent: ${theme.accent}`);
    vars.push(`--accent-soft: color-mix(in srgb, ${theme.accent} ${isLight ? '12%' : '18%'}, transparent)`);
    vars.push(`--accent-border: color-mix(in srgb, ${theme.accent} 42%, transparent)`);
    vars.push(`--ambient-tint: color-mix(in srgb, ${theme.accent} ${isLight ? '15%' : '30%'}, transparent)`);
  }
  return vars.join('; ');
}
