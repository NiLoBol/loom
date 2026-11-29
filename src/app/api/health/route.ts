import { NextResponse } from 'next/server';
import { CATALOG } from '@/ds/registry';
import { listDir, REPO_NAME } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const out: any = { ok: true, components: CATALOG.length, groups: {}, store: REPO_NAME, db: 'skip', pages: 0, content: 0 };
  for (const m of CATALOG) out.groups[m.group] = (out.groups[m.group] || 0) + 1;
  try {
    const pages = await listDir('pages');
    const posts = await listDir('content/post');
    out.db = 'ok';
    out.pages = pages.length;
    out.content = posts.length;
    out.slugs = pages.map((n) => (n === 'index.json' ? '/' : '/' + n.replace(/\.json$/, '').replace(/__/g, '/')));
  } catch (e: any) {
    out.db = 'error: ' + (e?.message || 'unknown');
  }
  return NextResponse.json(out);
}
