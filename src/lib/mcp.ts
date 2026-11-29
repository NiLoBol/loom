import { CATALOG, catalogFor } from '@/ds/registry';
import { validateBlocks } from '@/ds/render';
import type { Block } from '@/ds/types';
import { deletePage, getPageRaw, listPages, savePage, setStatus, getSettingsRaw, saveSettings } from './pages';
import { listContent, upsertContent, deleteContent } from './content';
import { db } from './db';

const S = (type: string, desc: string) => ({ type, description: desc });
const obj = (props: Record<string, any>, required: string[] = []) => ({
  type: 'object',
  properties: props,
  required,
  additionalProperties: true,
});
const arr = (desc: string, items: Record<string, any> = { type: 'object' }) => ({ type: 'array', description: desc, items });
const str = (desc: string) => S('string', desc);

const blocksSchema = arr(
  'blocks[] = [{type, props, children?}] — component ที่มีใน ds_catalog เท่านั้น',
  obj({ type: str('ชื่อ component'), props: { type: 'object' }, children: { type: 'array' } }, ['type'])
);

export const TOOLS = [
  { name: 'ping', description: 'เช็คว่าเซิร์ฟเวอร์ตอบ', inputSchema: obj({}) },
  {
    name: 'ds_catalog',
    description: 'รายการ component ทั้งหมดใน design system พร้อม what/when/not/props — ใช้อ่านก่อนประกอบหน้า',
    inputSchema: obj({ group: str('กรองเฉพาะกลุ่ม: chrome | marketing | content | layout') }),
  },
  { name: 'ds_validate', description: 'ตรวจ blocks ก่อนบันทึก (type มีจริง + prop ที่จำเป็นครบ)', inputSchema: obj({ blocks: blocksSchema }, ['blocks']) },
  { name: 'page_list', description: 'ลิสต์หน้าที่มีใน DB', inputSchema: obj({}) },
  { name: 'page_get', description: 'อ่านหน้าเป็น JSON (blocks เต็ม) เพื่อแก้แล้วส่งกลับ', inputSchema: obj({ slug: str('เช่น / หรือ /pricing') }, ['slug']) },
  {
    name: 'page_create',
    description: 'สร้างหน้าใหม่ (ถ้ามีอยู่แล้วจะเขียนทับ) — มีผลทันที ไม่ต้อง deploy',
    inputSchema: obj(
      {
        slug: str('path เช่น /about'),
        title: str('ชื่อหน้า'),
        blocks: blocksSchema,
        seo: obj({ title: str(''), desc: str('') }),
        theme: { type: 'string', enum: ['light', 'dark'] },
        status: { type: 'string', enum: ['published', 'draft'] },
      },
      ['slug', 'title', 'blocks']
    ),
  },
  {
    name: 'page_update',
    description: 'แก้หน้าเดิม (ส่ง blocks ทั้งชุดเมื่อต้องการแทนที่)',
    inputSchema: obj({ slug: str(''), blocks: blocksSchema, title: str(''), seo: { type: 'object' }, theme: str('light|dark') }, ['slug']),
  },
  { name: 'page_publish', description: 'เปิด/ปิดหน้า (published | draft)', inputSchema: obj({ slug: str(''), status: S('string', 'published | draft') }, ['slug', 'status']) },
  { name: 'page_delete', description: 'ลบหน้าออกจาก DB', inputSchema: obj({ slug: str('') }, ['slug']) },
  { name: 'content_list', description: 'ลิสต์คอนเทนต์ (เช่น post) ที่ ArticleList ใช้', inputSchema: obj({ kind: str('post'), limit: { type: 'number' } }) },
  {
    name: 'content_upsert',
    description: 'เพิ่ม/แก้คอนเทนต์ 1 ชิ้น (ใช้กับ ArticleList)',
    inputSchema: obj({ kind: str('post'), slug: str(''), title: str(''), excerpt: str(''), date: str('YYYY-MM-DD'), tag: str(''), data: { type: 'object' } }, ['kind', 'slug', 'title']),
  },
  { name: 'content_delete', description: 'ลบคอนเทนต์', inputSchema: obj({ kind: str(''), slug: str('') }, ['kind', 'slug']) },
  { name: 'settings_get', description: 'อ่านธีม/โทเคน/เมนูที่ใช้ทั้งเว็บ', inputSchema: obj({}) },
  {
    name: 'settings_set',
    description: 'ตั้งธีม (light/dark) แทนสีด้วย tokens (เช่น {"brand":"#0f766e"}) และเมนู',
    inputSchema: obj({ theme: str('light|dark'), tokens: { type: 'object' }, nav: arr('[{label,href}]') }),
  },
  { name: 'stats', description: 'จำนวนหน้า/คอนเทนต์/component', inputSchema: obj({}) },
];

async function stats() {
  const d = await db();
  return {
    pages: await d.collection('pages').countDocuments({}),
    content: await d.collection('content').countDocuments({}),
    components: CATALOG.length,
    slugs: (await d.collection('pages').find({}, { projection: { slug: 1, status: 1, title: 1 } }).toArray()),
  };
}

export async function callTool(name: string, args: any = {}): Promise<any> {
  switch (name) {
    case 'ping':
      return { ok: true, server: 'loom', time: new Date().toISOString() };

    case 'ds_catalog': {
      const list = catalogFor(args.group);
      return {
        count: list.length,
        note: 'ถ้าไม่มีตัวที่ตรงงาน → สร้าง component ใหม่ใน src/ds/groups/*.tsx แล้ว deploy 1 ครั้ง (ห้ามยัด HTML ดิบลง DB)',
        components: list,
      };
    }

    case 'ds_validate': {
      const errs = validateBlocks(args.blocks || []);
      return { ok: errs.length === 0, errors: errs };
    }

    case 'page_list':
      return { pages: await listPages() };

    case 'page_get': {
      const p = await getPageRaw(args.slug);
      return p ? { found: true, page: p } : { found: false, slug: args.slug };
    }

    case 'page_create': {
      const errs = validateBlocks(args.blocks || []);
      if (errs.length) return { ok: false, errors: errs };
      const res = await savePage({ slug: args.slug, title: args.title, blocks: args.blocks, seo: args.seo, theme: args.theme, status: args.status || 'published' });
      return { ok: true, ...res, url: res.slug };
    }

    case 'page_update': {
      if (args.blocks) {
        const errs = validateBlocks(args.blocks);
        if (errs.length) return { ok: false, errors: errs };
      }
      const res = await savePage({ slug: args.slug, blocks: args.blocks, title: args.title, seo: args.seo, theme: args.theme });
      return { ok: true, ...res };
    }

    case 'page_publish': {
      const res = await setStatus(args.slug, args.status === 'draft' ? 'draft' : 'published');
      return { ok: true, ...res };
    }

    case 'page_delete':
      return { ok: true, ...(await deletePage(args.slug)) };

    case 'content_list':
      return { items: await listContent(args.kind || 'post', args.limit || 20) };

    case 'content_upsert':
      return { ok: true, ...(await upsertContent(args)) };

    case 'content_delete':
      return await deleteContent(args.kind, args.slug);

    case 'settings_get':
      return await getSettingsRaw();

    case 'settings_set':
      return await saveSettings({ theme: args.theme, tokens: args.tokens, nav: args.nav });

    case 'stats':
      return await stats();

    default:
      throw new Error('unknown tool: ' + name);
  }
}

/** แปลง blocks ที่ส่งมาเป็นรูปแบบที่ปลอดภัย (ตัด field แปลกปลอม) */
export function cleanBlocks(list: Block[]): Block[] {
  return (list || []).slice(0, 200).map((b) => ({
    id: b.id || undefined,
    type: String(b.type),
    props: b.props || {},
    children: b.children ? cleanBlocks(b.children) : undefined,
  }));
}
