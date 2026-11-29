import React from 'react';
import type { Group } from '../types';
import { Sec, Row, Grid, H, Lede, P, Small, Eyebrow, Card, Badge, Btn, Media, Ico } from '../kit';
import { listContent } from '../../lib/content';
import './content.css';

/* ------------------------------------------------------------------ types */
type Item = { title: string; text?: string; tag?: string; href?: string; meta?: string };
type CardGridP = { eyebrow?: string; title?: string; lede?: string; items?: Item[]; cols?: 2 | 3; variant?: 'card' | 'soft' };
type ArticleListP = { title?: string; kind?: string; limit?: number; href?: string };
type ProseBlock = { h?: string; p?: string; list?: string[] };
type ProseP = { title?: string; blocks?: ProseBlock[]; width?: 'narrow' | 'default' };
type Shot = { src?: string; alt?: string; caption?: string };
type GalleryP = { items?: Shot[]; cols?: 2 | 3 };
type TableP = { title?: string; head?: string[]; rows?: string[][]; note?: string };

/* ---------------------------------------------------------------- helpers */
const TH_MONTH = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

function thDate(iso?: string): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  const mi = Number(m[2]) - 1;
  return `${Number(m[3])} ${TH_MONTH[mi] || ''} ${m[1]}`;
}

const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));
const cls = (...v: Array<string | false | undefined | null>) => v.filter(Boolean).join(' ');

function Head({ eyebrow, title, lede, aside }: {
  eyebrow?: string; title?: string; lede?: string; aside?: React.ReactNode;
}) {
  if (!eyebrow && !title && !lede && !aside) return null;
  return (
    <header className="lc-head">
      <div className="lc-head__text">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        {title ? <H level={2}>{title}</H> : null}
        {lede ? <Lede>{lede}</Lede> : null}
      </div>
      {aside ? <div className="lc-head__aside">{aside}</div> : null}
    </header>
  );
}

/* --------------------------------------------------------------- registry */
const content = {
  /* ----------------------------------------------------------- CardGrid */
  CardGrid: {
    meta: {
      name: 'CardGrid',
      group: 'content',
      what: 'หัวข้อหมู่ + การ์ดหลายใบเรียงเป็นกริด 2-3 คอลัมน์ (มีเลขลำดับและป้ายกำกับ)',
      when: [
        'แนะนำรายการเนื้อหา/หัวข้อ 3-6 อย่างที่เท่ากัน',
        'หน้า hub ที่ต้องพาไปยังหน้าลูก',
        'ต้องการการ์ดที่กดได้ทั้งใบ (มี href)',
      ],
      not: [
        'ข้อความยาวกว่านี้แล้ว (เกิน ~3 บรรทัดต่อใบ) → ใช้ ArticleList หรือ Prose',
        'ต้องมีตัวกรอง/แท็ก/ค้นหา → ใช้ component ที่มี filter ใหม่',
        'ต้องมีการ์ดที่มีภาพใหญ่ด้านบน → ใช้ Gallery หรือสร้างใหม่',
      ],
      variants: ['cols 2', 'cols 3', 'card', 'soft'],
      required: ['items'],
      props: {
        eyebrow: 'string — บรรทัดเล็กเหนือหัวข้อ',
        title: 'string — หัวข้อหมู่ (optional)',
        lede: 'string — คำอธิบายสั้นใต้หัวข้อ (optional)',
        items: 'array<{title,text?,tag?,href?,meta?}> — อย่างละ 2-6 ใบ; href ทำให้ทั้งใบกดได้, meta คือบรรทัดล่างสุด',
        cols: '2 | 3 — จำนวนคอลัมน์ (default 3)',
        variant: "'card' | 'soft' — การ์ดมีขอบเงา หรือพื้นเทาเรียบ (default card)",
      },
    },
    render(p: CardGridP) {
      const items = p.items || [];
      const soft = p.variant === 'soft';
      return (
        <Sec>
          <Head eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
          <Grid cols={p.cols || 3} cls="lc-cg">
            {items.map((it, i) => (
              <Card
                key={i}
                href={it.href}
                variant={soft ? 'soft' : it.href ? 'hover' : 'default'}
                cls="lc-cg__card"
              >
                <div className="lc-cg__top">
                  <span className="lc-cg__num">{pad2(i + 1)}</span>
                  {it.tag ? <Badge>{it.tag}</Badge> : null}
                </div>
                <H level={4} cls="lc-cg__title">{it.title}</H>
                {it.text ? <div className="lc-cg__text"><P>{it.text}</P></div> : null}
                {it.meta || it.href ? (
                  <Row between cls="lc-cg__foot">
                    <Small>{it.meta || ''}</Small>
                    {it.href ? <span className="lc-cg__go" aria-hidden="true"><Ico name="arrow" size={16} /></span> : null}
                  </Row>
                ) : null}
              </Card>
            ))}
          </Grid>
        </Sec>
      );
    },
  },

  /* -------------------------------------------------------- ArticleList */
  ArticleList: {
    meta: {
      name: 'ArticleList',
      group: 'content',
      what: 'รายการบทความจาก DB (kind=post): วันที่ + หัวข้อ + เกริ่น + ป้ายกำกับ โดยดึงข้อมูลเองตอน render',
      when: [
        'มีคอนเทนต์ชนิด post อยู่ใน DB แล้ว',
        'ต้องการรายการล่าสุดบนหน้าแรก/หน้า /blog',
        'อยากได้ลิสต์ที่อัปเดตเองเมื่อมีบทความใหม่ (ไม่ต้องแก้หน้า)',
      ],
      not: [
        'ต้องมีตัวกรอง/ค้นหา/เลือกแท็ก',
        'ต้องมี pagination มากกว่า limit ที่ขอ',
        'ต้องแสดงเนื้อหาเต็มในหน้าเดียว → ใช้ Prose',
      ],
      variants: ['limit 3', 'limit 5', 'href กำหนดฐานลิงก์'],
      required: [],
      props: {
        title: 'string — หัวข้อเหนือลิสต์ (optional)',
        kind: "string — ชนิดคอนเทนต์ใน DB (default 'post')",
        limit: 'number — จำนวนสูงสุด (default 3, เพดาน 50)',
        href: "string — ฐานของลิงก์แถว (default '/blog') → ลิงก์จริงคือ href + '/' + slug",
      },
      data: 'content',
    },
    async render(p: ArticleListP) {
      const docs = await listContent(p.kind || 'post', p.limit || 3);
      const base = (p.href || '/blog').replace(/\/+$/, '');
      const more = p.href || '/blog';
      return (
        <Sec>
          <Head
            title={p.title}
            aside={p.href || p.title ? <Btn href={more} variant="ghost">ดูทั้งหมด<Ico name="arrow" size={16} /></Btn> : null}
          />
          {docs.length ? (
            <ul className="lc-al">
              {docs.map((d, i) => (
                <li key={`${d.slug}-${i}`}>
                  <a className="lc-al__row" href={`${base}/${d.slug}`}>
                    <span className="lc-al__date"><time dateTime={d.date || undefined}>{thDate(d.date)}</time></span>
                    <span className="lc-al__main">
                      {d.tag ? <span className="lc-al__tag">{d.tag}</span> : null}
                      <span className="lc-al__title">{d.title}</span>
                      {d.excerpt ? <span className="lc-al__ex">{d.excerpt}</span> : null}
                    </span>
                    <span className="lc-al__go" aria-hidden="true"><Ico name="arrow" size={18} /></span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="lc-al__empty">
              <Small>
                ยังไม่มีคอนเทนต์ชนิด “{p.kind || 'post'}” — เพิ่มได้ด้วย MCP tool content_upsert
              </Small>
            </div>
          )}
        </Sec>
      );
    },
  },

  /* --------------------------------------------------------------- Prose */
  Prose: {
    meta: {
      name: 'Prose',
      group: 'content',
      what: 'เนื้อหายาวแบบบทความ: หัวข้อย่อย + ย่อหน้า + ลูกดอก ในคอลัมน์อ่านสบาย',
      when: [
        'หน้าเนื้อหา/blog post/นโยบาย ที่ต้องอ่านยาว',
        'ต้องคุมความกว้างบรรทัดให้อ่านสบาย (60-75 ตัวอักษร)',
        'เนื้อหาเป็นข้อความล้วน ไม่มีภาพหรือการ์ด',
      ],
      not: [
        'ต้องมีสารบัญ/สารบัญด้านข้าง → ต้องมี component ใหม่',
        'ต้องมีภาพแทรกในเนื้อหา → ใช้ Gallery หรือสร้างใหม่',
        'เนื้อหาสั้นกว่า 3 ย่อหน้า → ใช้ CardGrid หรือ P ใน block อื่น',
      ],
      variants: ['narrow', 'default'],
      required: ['blocks'],
      props: {
        title: 'string — หัวข้อบนสุดของบทความ (optional)',
        blocks: "array<{h?,p?,list?}> — แต่ละก้อนมีหัวข้อย่อย หรือย่อหน้า หรือลูกดอก",
        width: "'narrow' | 'default' — ความกว้างคอลัมน์อ่าน (default narrow ~620px, default ~720px)",
      },
    },
    render(p: ProseP) {
      const blocks = p.blocks || [];
      return (
        <Sec width="narrow">
          <div className={cls('lc-prose', p.width === 'default' && 'lc-prose--wide')}>
            {p.title ? <H level={2} cls="lc-prose__title">{p.title}</H> : null}
            {blocks.map((b, i) => (
              <div
                key={i}
                className={cls('lc-prose__block', i === 0 && !!b.p && !b.h && 'lc-prose__lead')}
              >
                {b.h ? <H level={3} cls="lc-prose__h">{b.h}</H> : null}
                {b.p ? <P>{b.p}</P> : null}
                {b.list && b.list.length ? (
                  <ul className="lc-prose__ul">
                    {b.list.map((li, j) => <li key={j}>{li}</li>)}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </Sec>
      );
    },
  },

  /* ------------------------------------------------------------- Gallery */
  Gallery: {
    meta: {
      name: 'Gallery',
      group: 'content',
      what: 'กริดภาพถ่ายพร้อมคำบรรยายใต้ภาพ (2-3 คอลัมน์)',
      when: [
        'มีภาพจริงหลายภาพที่อยากโชว์เท่ากัน',
        'หน้าแกลเลอรี/ผลงาน/บรรยากาศสถานที่',
        'ต้องการคำบรรยายใต้ภาพแต่ละใบ',
      ],
      not: [
        'ต้องกดภาพเพื่อดูใหญ่/สไลด์ → ต้องมี lightbox (client component) ใหม่',
        'ภาพต้องโชว์เดี่ยวเต็มความกว้าง → ใช้ Media ใน block อื่น',
        'เป็นภาพประกอบการ์ดที่มีข้อความ → ใช้ CardGrid',
      ],
      variants: ['cols 2', 'cols 3'],
      required: ['items'],
      props: {
        items: 'array<{src,alt?,caption?}> — src คือ path/URL ของภาพ, alt ช่วยการเข้าถึง',
        cols: '2 | 3 — จำนวนคอลัมน์ (default 2)',
      },
    },
    render(p: GalleryP) {
      const items = p.items || [];
      if (!items.length) return null;
      return (
        <Sec pad="sm">
          <Grid cols={p.cols || 2} cls="lc-gal">
            {items.map((it, i) => (
              <figure key={i} className="lc-gal__item">
                <Media src={it.src} alt={it.alt || it.caption || ''} ratio="4" />
                {it.caption ? <figcaption className="lc-gal__cap">{it.caption}</figcaption> : null}
              </figure>
            ))}
          </Grid>
        </Sec>
      );
    },
  },

  /* --------------------------------------------------------------- Table */
  Table: {
    meta: {
      name: 'Table',
      group: 'content',
      what: 'ตารางข้อมูลจริง: หัวคอลัมน์ + แถวสลับสี + หมายเหตุใต้ตาราง (มือถือเลื่อนแนวนอนได้)',
      when: [
        'เทียบข้อมูลเป็นคอลัมน์เดียวกัน (สเปก/ราคา/ตารางเวลา)',
        'ข้อมูลมีตัวเลขต้องอ่านเทียบกันลงมา',
        'ไม่เกิน ~6 คอลัมน์ และไม่ต้องเรียง/กรอง',
      ],
      not: [
        'ต้องกดเรียงคอลัมน์/กรองแถว → client component ใหม่',
        'แค่เทียบ 2-3 แพ็กเกจแบบการ์ด → ใช้ CardGrid หรือ PricingTable',
        'มือถือต้องเห็นทุกคอลัมน์พร้อมกันโดยไม่เลื่อน → สร้างใหม่แบบการ์ดต่อแถว',
      ],
      required: ['head', 'rows'],
      props: {
        title: 'string — หัวข้อเหนือตาราง (optional)',
        head: 'array<string> — ชื่อคอลัมน์ เรียงตามลำดับ',
        rows: 'array<array<string>> — แต่ละแถวมีจำนวนช่องเท่ากับ head',
        note: 'string — หมายเหตุตัวเล็กใต้ตาราง (optional)',
      },
    },
    render(p: TableP) {
      const head = p.head || [];
      const rows = p.rows || [];
      return (
        <Sec pad="sm">
          {p.title ? (
            <header className="lc-head">
              <div className="lc-head__text"><H level={2}>{p.title}</H></div>
            </header>
          ) : null}
          <div className="lc-tbl__wrap">
            <table className="lc-tbl">
              {head.length ? (
                <thead>
                  <tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr>
                </thead>
              ) : null}
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((c, j) => (
                      <td key={j} className={j === 0 ? 'lc-tbl__key' : undefined}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {p.note ? <div className="lc-tbl__note"><Small>{p.note}</Small></div> : null}
        </Sec>
      );
    },
  },
} as Group;

export default content;
