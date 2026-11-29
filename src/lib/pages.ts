import { unstable_cache, revalidateTag } from 'next/cache';
import { readJson, writeJson, listDir, removeFile } from './store';
import type { Block } from '@/ds/types';

export type Page = {
  slug: string;
  title: string;
  blocks: Block[];
  seo?: { title?: string; desc?: string };
  status?: 'published' | 'draft';
  theme?: 'light' | 'dark';
  nav?: { label: string; href: string }[];
  updatedAt?: string;
};

export const SITE = process.env.LOOM_SITE || 'demo';

export function normalize(slug: string): string {
  if (!slug) return '/';
  let s = decodeURI(String(slug)).trim().toLowerCase();
  if (!s.startsWith('/')) s = '/' + s;
  if (s.length > 1) s = s.replace(/\/+$/, '');
  return s || '/';
}

export function fileFor(slug: string): string {
  const s = normalize(slug);
  const name = s === '/' ? 'index' : s.slice(1).replace(/\//g, '__');
  return `pages/${name}.json`;
}

export function slugFromFile(name: string): string {
  const base = name.replace(/\.json$/, '');
  return base === 'index' ? '/' : '/' + base.replace(/__/g, '/');
}

export async function getPageRaw(slug: string): Promise<Page | null> {
  const s = normalize(slug);
  const doc = await readJson<Page>(fileFor(s));
  if (!doc) return null;
  const settings = await getSettingsRaw();
  return {
    slug: doc.slug || s,
    title: doc.title || '',
    blocks: doc.blocks || [],
    seo: doc.seo || {},
    status: doc.status || 'published',
    theme: doc.theme,
    updatedAt: doc.updatedAt,
    nav: settings.nav,
  };
}

export async function getPage(slug: string): Promise<Page | null> {
  const s = normalize(slug);
  return unstable_cache(() => getPageRaw(s), ['loom-page', s], { tags: [`page:${s}`], revalidate: 86400 })();
}

export async function listPages() {
  const names = await listDir('pages');
  const out = [];
  for (const n of names) {
    const doc = await readJson<Page>(`pages/${n}`).catch(() => null);
    if (!doc) continue;
    out.push({
      slug: doc.slug || slugFromFile(n),
      title: doc.title || '',
      status: doc.status || 'published',
      blocks: (doc.blocks || []).length,
      updatedAt: doc.updatedAt,
    });
  }
  return out.sort((a, b) => (a.slug < b.slug ? -1 : 1));
}

export async function savePage(input: Partial<Page> & { slug: string }, replaceBlocks = true) {
  const s = normalize(input.slug);
  const path = fileFor(s);
  const old = (await readJson<Page>(path)) || ({} as Page);
  const now = new Date().toISOString();
  const next: Page = {
    slug: s,
    title: input.title !== undefined ? input.title : old.title || s,
    blocks: replaceBlocks && input.blocks !== undefined ? input.blocks : old.blocks || [],
    seo: input.seo !== undefined ? input.seo : old.seo || {},
    status: input.status !== undefined ? input.status : old.status || 'published',
    theme: input.theme !== undefined ? input.theme : old.theme,
    updatedAt: now,
  };
  await writeJson(path, next, `page ${s}: ${next.blocks.length} blocks`);
  revalidateTag(`page:${s}`);
  return { slug: s, created: !old.slug, updated: !!old.slug, blocks: next.blocks.length, updatedAt: now };
}

export async function setStatus(slug: string, status: 'published' | 'draft') {
  return savePage({ slug, status }, false);
}

export async function deletePage(slug: string) {
  const s = normalize(slug);
  const r = await removeFile(fileFor(s), `delete page ${s}`);
  revalidateTag(`page:${s}`);
  return { slug: s, deleted: r.deleted };
}

/* ---------- settings ---------- */
export type Settings = {
  theme?: 'light' | 'dark';
  tokens?: Record<string, string>;
  nav?: { label: string; href: string }[];
};

export async function getSettingsRaw(): Promise<Settings> {
  try {
    const doc = await readJson<Settings>('settings.json');
    if (!doc) return { theme: 'light', tokens: {}, nav: [] };
    return { theme: doc.theme || 'light', tokens: doc.tokens || {}, nav: doc.nav || [] };
  } catch {
    return { theme: 'light', tokens: {}, nav: [] };
  }
}

export async function getSettings(): Promise<Settings> {
  return unstable_cache(() => getSettingsRaw(), ['loom-settings', SITE], { tags: ['settings'], revalidate: 86400 })();
}

export async function saveSettings(patch: Settings) {
  const old = await getSettingsRaw();
  const next: Settings = {
    theme: patch.theme ?? old.theme,
    tokens: patch.tokens ?? old.tokens,
    nav: patch.nav ?? old.nav,
  };
  await writeJson('settings.json', next, 'settings: theme/tokens/nav');
  revalidateTag('settings');
  return { ok: true, settings: next };
}
