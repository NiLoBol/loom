import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getPage, listPages } from '@/lib/pages';
import { Render } from '@/ds/render';

export const dynamic = 'force-dynamic';

type P = { params: Promise<{ slug?: string[] }> };

function toSlug(parts?: string[]) {
  return '/' + (parts || []).join('/');
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const s = toSlug(slug);
  try {
    const page = await getPage(s);
    if (!page) return { title: 'ไม่พบหน้า' };
    return {
      title: page.seo?.title || page.title,
      description: page.seo?.desc,
      openGraph: { title: page.seo?.title || page.title, description: page.seo?.desc },
    };
  } catch {
    return {};
  }
}

export default async function Page({ params }: P) {
  const { slug } = await params;
  const s = toSlug(slug);
  const page = await getPage(s);
  if (!page) {
    const all = await listPages().catch(() => []);
    return (
      <main>
        <section className="l-sec">
          <div className="l-wrap l-wrap--narrow">
            <p className="l-eyebrow">404</p>
            <h1 className="l-h2">ยังไม่มีหน้านี้ในฐานข้อมูล</h1>
            <p className="l-p" style={{ marginTop: 12 }}>
              สร้างได้ทันทีผ่าน MCP <code>page_create</code> — ไม่ต้อง deploy ใหม่
            </p>
            <ul style={{ marginTop: 24, color: 'var(--ink-2)', lineHeight: 2 }}>
              {all.map((x) => (
                <li key={x.slug}>
                  <a href={x.slug} style={{ textDecoration: 'underline' }}>{x.slug}</a> — {x.title}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    );
  }
  if (page.status === 'draft') notFound();
  return <main><Render blocks={page.blocks} ctx={{ slug: s }} /></main>;
}
