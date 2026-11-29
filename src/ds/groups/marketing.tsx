import React from 'react';
import './marketing.css';
import { Sec, Stack, Grid, H, Lede, P, Small, Eyebrow, Ico, Btn } from '../kit';
import type { Group, Meta } from '../types';

/* meta helper: ตรวจรูปร่าง metadata ตอน compile (what/when/not/props ครบ) */
function M(m: Meta): Meta {
  return m;
}

/* section head — eyebrow / title / lede แบบเดียวกันทุก component (ไม่ใส่ก็ได้) */
function Head({ eyebrow, title, lede }: { eyebrow?: string; title?: string; lede?: string }) {
  if (!eyebrow && !title && !lede) return null;
  return (
    <div className="lm-head">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      {title ? <H level={2}>{title}</H> : null}
      {lede ? <Lede>{lede}</Lede> : null}
    </div>
  );
}

const marketing: Group = {
  /* ---------------------------------------------------------------- 1 */
  FeatureGrid: {
    meta: M({
      name: 'FeatureGrid',
      group: 'marketing',
      what: 'การ์ดฟีเจอร์ 2-3 คอลัมน์ มีไอคอนเส้น + หัวข้อ + คำอธิบายสั้น',
      when: [
        'มีจุดขาย 3-6 ข้อที่น้ำหนักเท่ากันทุกข้อ',
        'ต้องการให้คนสแกนเร็วด้วยไอคอน',
        'ต่อจาก hero ในหน้า landing / why',
      ],
      not: [
        'มีข้อเดียวที่ต้องเน้น → ใช้ Prose หรือ split section',
        'ต้องเทียบรายละเอียดทีละหัวข้อ → Compare',
        'แต่ละข้อมีราคา/ปุ่มของตัวเอง → PricingTable',
      ],
      variants: ['cols=2', 'cols=3'],
      required: ['items'],
      props: {
        eyebrow: 'string — ป้ายเล็กเหนือหัวข้อ (ไม่ใส่ก็ได้)',
        title: 'string — หัวข้อ section',
        lede: 'string — คำอธิบายนำ 1-2 บรรทัด',
        items: 'array<{icon?,title,text}> — icon ใช้ชื่อจาก kit: arrow/check/bolt/shield/chart/spark/layers/plug/clock/star',
        cols: '2 | 3 — จำนวนคอลัมน์บนเดสก์ท็อป (ค่าเริ่มต้น 3)',
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      const cols = p.cols === 2 ? 2 : 3;
      return (
        <Sec tone="bg">
          <Stack gap={7}>
            <Head eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
            <Grid cols={cols} cls="lm-features">
              {items.map((it: any, i: number) => (
                <div className="lm-feature" key={i}>
                  <span className="lm-chip">
                    <Ico name={it.icon || 'spark'} size={18} />
                  </span>
                  <H level={4}>{it.title}</H>
                  <P>{it.text}</P>
                </div>
              ))}
            </Grid>
          </Stack>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 2 */
  StatRow: {
    meta: M({
      name: 'StatRow',
      group: 'marketing',
      what: 'แถวตัวเลขเด่น 3-4 ตัว คั่นด้วยเส้นบางบนพื้น surface-2',
      when: [
        'มีตัวเลขจริงที่ช่วยพิสูจน์ความน่าเชื่อถือ (จำนวนผู้ใช้ เวลา จำนวนหน้า)',
        'ต้องการช่วงพักสายตาระหว่าง section ที่แน่นข้อความ',
      ],
      not: [
        'ตัวเลขยังเป็นของสมมติ/ยังไม่มีข้อมูลจริง',
        'แต่ละตัวเลขต้องมีคำอธิบายยาว → ใช้ FeatureGrid',
        'ตัวเลขเป็นผลลัพธ์ของกราฟ → ใช้ chart component',
      ],
      required: ['items'],
      props: {
        items: 'array<{value,label}> — value เป็นสตริง เช่น "120+" หรือ "3.2 เท่า"',
        note: 'string — หมายเหตุใต้แถว (แหล่งที่มา/ช่วงเวลา กันคนอ่านคิดว่าเป็นข้อมูลมั่ว)',
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      return (
        <Sec tone="surface-2" pad="sm">
          <div className="lm-stats">
            {items.map((it: any, i: number) => (
              <div className="lm-stat" key={i}>
                <span className="lm-stat-v">{it.value}</span>
                <span className="lm-stat-l">{it.label}</span>
              </div>
            ))}
          </div>
          {p.note ? (
            <div className="lm-stats-note">
              <Small>{p.note}</Small>
            </div>
          ) : null}
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 3 */
  LogoCloud: {
    meta: M({
      name: 'LogoCloud',
      group: 'marketing',
      what: 'แถวชื่อลูกค้า/พันธมิตรแบบ wordmark ตัวเล็กสีจาง (ไม่มีรูปโลโก้)',
      when: [
        'มีรายชื่อลูกค้าจริง 4-8 รายที่ยินยอมให้ใส่ชื่อ',
        'ต้องการยืนยันตัวตนใต้ hero อย่างเบา ๆ ไม่แย่งความสนใจ',
      ],
      not: [
        'ยังไม่มีรายชื่อจริง — อย่าใส่ชื่อบริษัทปลอม',
        'ต้องแสดงไฟล์โลโก้/รูปภาพ → สร้าง component ใหม่ที่รับ logo image',
        'ต้องการรายละเอียดลูกค้ารายคน → Testimonial หรือ content CardGrid',
      ],
      required: ['items'],
      props: {
        title: 'string — ป้ายนำ เช่น "ใช้โดยทีม..."',
        items: 'string[] — ชื่อแบรนด์ 4-8 ราย (ตัวอักษรละตินอ่านสวยที่สุด)',
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      return (
        <Sec pad="sm">
          <div className="lm-logos-wrap">
            {p.title ? <p className="lm-logos-t">{p.title}</p> : null}
            <div className="lm-logos">
              {items.map((s: any, i: number) => (
                <span className="lm-logo" key={i}>
                  {s}
                </span>
              ))}
            </div>
          </div>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 4 */
  Steps: {
    meta: M({
      name: 'Steps',
      group: 'marketing',
      what: 'ลำดับขั้นตอน 3-4 ขั้น มีเลขกำกับ (numbered) หรือเส้นเวลาทางตั้ง (line)',
      when: [
        'อธิบายกระบวนการเป็นลำดับ เช่น สมัคร → ตั้งค่า → ใช้งาน',
        'มี 3-4 ขั้น แต่ละขั้นมีคำอธิบายสั้น 1-2 บรรทัด',
      ],
      not: [
        'ขั้นตอนมากกว่า 5 ขั้น → ใช้ Prose หรือรายการใน content',
        'ไม่ใช่ลำดับ (หัวข้อน้ำหนักเท่ากัน) → FeatureGrid',
        'ต้องการวันที่/กำหนดการจริง → สร้าง timeline component ใหม่',
      ],
      variants: ['numbered', 'line'],
      required: ['items'],
      props: {
        eyebrow: 'string — ป้ายเล็กเหนือหัวข้อ',
        title: 'string — หัวข้อ section',
        lede: 'string — คำอธิบายนำ',
        items: 'array<{title,text}> — เรียงตามลำดับที่ต้องการแสดง',
        variant:
          "'numbered' | 'line' — numbered = คอลัมน์มีเลขใหญ่บนเส้นคั่น, line = เส้นเวลาทางตั้งมีจุดบนเส้น (ค่าเริ่มต้น numbered)",
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      const line = p.variant === 'line';
      const cols: 3 | 4 = items.length > 3 ? 4 : 3;
      return (
        <Sec tone="surface">
          <Stack gap={7}>
            <Head eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
            {line ? (
              <div className="lm-line">
                {items.map((it: any, i: number) => (
                  <div className="lm-line-item" key={i}>
                    <H level={4}>{it.title}</H>
                    <P>{it.text}</P>
                  </div>
                ))}
              </div>
            ) : (
              <Grid cols={cols} cls="lm-steps">
                {items.map((it: any, i: number) => (
                  <div className="lm-step" key={i}>
                    <span className="lm-step-n">{String(i + 1).padStart(2, '0')}</span>
                    <H level={4}>{it.title}</H>
                    <P>{it.text}</P>
                  </div>
                ))}
              </Grid>
            )}
          </Stack>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 5 */
  PricingTable: {
    meta: M({
      name: 'PricingTable',
      group: 'marketing',
      what: 'ตารางราคา 2-3 แพ็กเกจ แต่ละแพ็กเกจมีรายการฟีเจอร์และปุ่ม CTA (แพ็กเกจแนะนำ = ขอบแบรนด์ + เงายก)',
      when: [
        'มีราคา 2-3 แพ็กเกจให้เทียบ',
        'ต้องเน้นแพ็กเกจแนะนำ 1 แพ็กเกจ (highlight: true)',
        'ฟีเจอร์ของแต่ละแพ็กเกจเป็นรายการสั้น ๆ',
      ],
      not: [
        'ต้องการ slider/ตัวเลือกซับซ้อนหรือคำนวณราคาเอง → สร้าง component ใหม่',
        'มีมากกว่า 4 แพ็กเกจ → ใช้ Table ใน content',
        'ขายของชิ้นเดียว ไม่มีแพ็กเกจ → ใช้ CTA',
      ],
      required: ['plans'],
      props: {
        eyebrow: 'string — ป้ายเล็กเหนือหัวข้อ',
        title: 'string — หัวข้อ section',
        lede: 'string — คำอธิบายนำ',
        plans:
          'array<{name,price,period?,note?,features:string[],cta:{label,href},highlight?:true}> — price เป็นสตริง เช่น "฿0" / "1,900"; highlight ใส่ได้แค่แพ็กเกจเดียว',
        footnote: 'string — หมายเหตุใต้ตาราง (VAT / ยกเลิกได้ทุกเมื่อ / ราคาต่อเดือน)',
      },
    }),
    render(p, ctx) {
      const plans = Array.isArray(p.plans) ? p.plans : [];
      if (!plans.length) return null;
      return (
        <Sec tone="bg" pad="lg">
          <Stack gap={7}>
            <Head eyebrow={p.eyebrow} title={p.title} lede={p.lede} />
            <div className="lm-plans">
              {plans.map((pl: any, i: number) => (
                <div className={`lm-plan${pl.highlight ? ' lm-plan--hi' : ''}`} key={i}>
                  <div className="lm-plan-h">
                    <span className="lm-plan-n">{pl.name}</span>
                    <div className="lm-price">
                      <span className="lm-price-v">{pl.price}</span>
                      {pl.period ? <span className="lm-price-p">{pl.period}</span> : null}
                    </div>
                    {pl.note ? <Small>{pl.note}</Small> : null}
                  </div>
                  {Array.isArray(pl.features) && pl.features.length ? (
                    <ul className="lm-feats">
                      {pl.features.map((f: string, k: number) => (
                        <li key={k}>
                          <Ico name="check" size={16} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {pl.cta ? (
                    <div className="lm-plan-cta">
                      <Btn href={pl.cta.href} variant={pl.highlight ? 'brand' : 'ghost'}>
                        {pl.cta.label}
                      </Btn>
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
            {p.footnote ? (
              <div className="lm-plan-foot">
                <Small>{p.footnote}</Small>
              </div>
            ) : null}
          </Stack>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 6 */
  Testimonial: {
    meta: M({
      name: 'Testimonial',
      group: 'marketing',
      what: 'คำรับรองจากลูกค้า 1 ข้อ (single) หรือหลายข้อในกริด (grid) พร้อมชื่อและตำแหน่งผู้พูด',
      when: [
        'มีคำพูดจริงจากลูกค้า/ผู้ใช้ที่ยินยอมให้เผยแพร่',
        'ต้องการความน่าเชื่อถือก่อนปุ่ม CTA',
      ],
      not: [
        'ยังไม่มีคำรับรองจริง — อย่าแต่งคำพูดหรือชื่อ',
        'ต้องมีคะแนนดาว/รีวิวหลายรายการพร้อมตัวกรอง → สร้าง component ใหม่',
        'ต้องการโลโก้ลูกค้า → LogoCloud',
      ],
      variants: ['single', 'grid'],
      required: ['items'],
      props: {
        eyebrow: 'string — ป้ายเล็กเหนือหัวข้อ',
        title: 'string — หัวข้อ section',
        items: 'array<{quote,author,role?}> — 1 ข้อสำหรับ single, 3 ข้อสำหรับ grid',
        variant: "'single' | 'grid' — single = การ์ดใหญ่ 1 ใบ, grid = 3 การ์ดเรียงคอลัมน์ (ค่าเริ่มต้น single)",
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      const grid = p.variant === 'grid' && items.length > 1;
      return (
        <Sec tone="surface-2">
          <Stack gap={7}>
            <Head eyebrow={p.eyebrow} title={p.title} />
            <div className={grid ? 'lm-quotes lm-quotes--grid' : 'lm-quotes lm-quotes--single'}>
              {items.map((it: any, i: number) => (
                <figure className="lm-quote" key={i}>
                  <blockquote className="lm-quote-q">{it.quote}</blockquote>
                  <figcaption className="lm-quote-a">
                    <span className="lm-quote-name">{it.author}</span>
                    {it.role ? <span className="lm-quote-role">{it.role}</span> : null}
                  </figcaption>
                </figure>
              ))}
            </div>
          </Stack>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 7 */
  FAQ: {
    meta: M({
      name: 'FAQ',
      group: 'marketing',
      what: 'คำถาม–คำตอบแบบยุบ/ขยาย ใช้ <details> ของเบราว์เซอร์ ไม่ต้องมี JS',
      when: [
        'มีคำถามที่ถูกถามซ้ำ 4-10 ข้อ',
        'ต้องการลดภาระหน้าซัพพอร์ตด้วยคำตอบสั้น',
      ],
      not: [
        'คำตอบยาวเป็นบทความ/ต้องมีรูป → ใช้ Prose',
        'ต้องค้นหา/กรองคำถาม หรือต้องเปิดหลายข้อพร้อมกัน → สร้าง component ใหม่',
      ],
      required: ['items'],
      props: {
        title: 'string — หัวข้อ section (เช่น "คำถามที่พบบ่อย")',
        items: 'array<{q,a}> — q = คำถามสั้น, a = คำตอบ 1-3 ประโยค',
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      return (
        <Sec width="narrow">
          <Stack gap={6}>
            {p.title ? <H level={2}>{p.title}</H> : null}
            <div className="lm-faq">
              {items.map((it: any, i: number) => (
                <details className="lm-faq-i" key={i}>
                  <summary className="lm-faq-s">
                    <span className="lm-faq-q">{it.q}</span>
                    <span className="lm-faq-x" aria-hidden="true">
                      <Ico name="arrow" size={16} />
                    </span>
                  </summary>
                  <p className="lm-faq-a">{it.a}</p>
                </details>
              ))}
            </div>
          </Stack>
        </Sec>
      );
    },
  },

  /* ---------------------------------------------------------------- 8 */
  Compare: {
    meta: M({
      name: 'Compare',
      group: 'marketing',
      what: 'เทียบของเดิมกับของใหม่ทีละหัวข้อ (คอลัมน์: หัวข้อ | แบบเดิม | แบบใหม่)',
      when: [
        'อธิบายว่าอะไรดีขึ้นเมื่อเปลี่ยนมาใช้ (before/after)',
        'มี 3-5 หัวข้อที่เทียบด้วยข้อความสั้น ๆ',
      ],
      not: [
        'เปรียบเทียบหลายสินค้าพร้อมราคา → PricingTable',
        'ตารางหลายคอลัมน์/ตัวเลขเยอะ → Table ใน content',
        'ไม่มีการเปรียบเทียบ แค่บอกข้อดี → FeatureGrid',
      ],
      required: ['items'],
      props: {
        title: 'string — หัวข้อ section',
        lede: 'string — คำอธิบายนำ',
        items: 'array<{aspect,before,after}> — aspect = หัวข้อที่เทียบ, before = แบบเดิม, after = แบบใหม่',
        note: 'string — หมายเหตุใต้ตาราง (เช่น ที่มาของตัวเลข)',
      },
    }),
    render(p, ctx) {
      const items = Array.isArray(p.items) ? p.items : [];
      if (!items.length) return null;
      return (
        <Sec tone="surface" pad="lg">
          <Stack gap={6}>
            <Head title={p.title} lede={p.lede} />
            <div className="lm-cmp">
              {items.map((it: any, i: number) => (
                <div className="lm-cmp-row" key={i}>
                  <div className="lm-cmp-k">{it.aspect}</div>
                  <div className="lm-cmp-b">
                    <span className="lm-cmp-dot" aria-hidden="true" />
                    <span>{it.before}</span>
                  </div>
                  <div className="lm-cmp-c">
                    <span className="lm-cmp-chk">
                      <Ico name="check" size={15} />
                    </span>
                    <span>{it.after}</span>
                  </div>
                </div>
              ))}
            </div>
            {p.note ? <Small>{p.note}</Small> : null}
          </Stack>
        </Sec>
      );
    },
  },
};

export default marketing;
