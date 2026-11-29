import { unstable_cache, revalidateTag } from 'next/cache';
import { readJson, writeJson, listDir, removeFile } from './store';

export type Doc = {
  kind: string;
  slug: string;
  title: string;
  excerpt?: string;
  date?: string;
  tag?: string;
  data?: Record<string, any>;
};

function clean(kind: string) {
  return String(kind || 'post').toLowerCase().replace(/[^a-z0-9-]/g, '');
}

export async function listContent(kind = 'post', limit = 6): Promise<Doc[]> {
  const k = clean(kind);
  return unstable_cache(
    async () => {
      try {
        const names = await listDir(`content/${k}`);
        const docs: Doc[] = [];
        for (const n of names.slice(0, 50)) {
          const d = await readJson<Doc>(`content/${k}/${n}`).catch(() => null);
          if (d) docs.push(d);
        }
        return docs.sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, Math.min(limit, 50));
      } catch {
        return [];
      }
    },
    ['loom-content', k, String(limit)],
    { tags: [`content:${k}`], revalidate: 86400 }
  )();
}

export async function upsertContent(input: Doc) {
  const k = clean(input.kind);
  const slug = String(input.slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!slug) throw new Error('slug ว่างไม่ได้');
  const doc: Doc = {
    kind: k,
    slug,
    title: input.title,
    excerpt: input.excerpt,
    date: input.date,
    tag: input.tag,
    data: input.data,
  };
  await writeJson(`content/${k}/${slug}.json`, doc, `content ${k}/${slug}`);
  revalidateTag(`content:${k}`);
  return { ok: true, kind: k, slug };
}

export async function deleteContent(kind: string, slug: string) {
  const r = await removeFile(`content/${clean(kind)}/${slug}.json`, `delete content ${kind}/${slug}`);
  revalidateTag(`content:${clean(kind)}`);
  return { ok: true, deleted: r.deleted };
}
