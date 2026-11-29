import React from 'react';
import type { Group } from '../types';
import { Sec, Stack, Row, Grid, H, Lede, P, Small, Eyebrow, Btn, Ico } from '../kit';
import './chrome.css';

const chrome: Group = {
  /* ------------------------------------------------------------------ Nav */
  Nav: {
    meta: {
      name: 'Nav',
      group: 'chrome',
      what: 'แถบเมนูบนสุด (โลโก้ + ลิงก์ + ปุ่ม CTA) แบบ sticky',
      when: ['ทุกหน้าที่มีเมนูหลัก', 'ต้องการปุ่ม CTA เด่นบนหัวเว็บ'],
      not: ['ต้องการเมนูหลายระดับ/มี dropdown ซับซ้อน', 'ต้องการ mega-menu หรือ sidebar'],
      variants: ['sticky', 'surface'],
      required: ['links'],
      props: {
        brand: 'string — ชื่อเว็บที่แสดง',
        links: 'array<{label,href}> — ลิงก์หลัก 3-5 อัน',
        cta: '{label,href} — ปุ่มด้านขวา (ไม่ใส่ก็ได้)',
        tone: "'bg' | 'surface' — สีพื้นหลัง",
      },
    },
    render(p) {
      const links = p.links || [];
      return (
        <header className={`lc-nav lc-nav--${p.tone || 'bg'}`}>
          <div className="l-wrap lc-nav__in">
            <a className="lc-nav__brand" href="/">
              <span className="lc-nav__mark" aria-hidden="true">
                <i /><i /><i /><i />
              </span>
              {p.brand || 'Loom'}
            </a>
            <nav className="lc-nav__links" aria-label="เมนูหลัก">
              {links.map((l: any, i: number) => (
                <a key={i} href={l.href} className="lc-nav__link">{l.label}</a>
              ))}
            </nav>
            {p.cta ? (
              <Btn href={p.cta.href} variant="brand" size="sm">{p.cta.label}</Btn>
            ) : null}
          </div>
        </header>
      );
    },
  },

  /* ----------------------------------------------------------------- Hero */
  Hero: {
    meta: {
      name: 'Hero',
      group: 'chrome',
      what: 'ช่วงเปิดหน้า: หัวข้อใหญ่ + คำอธิบาย + ปุ่ม + ภาพประกอบด้านขวา',
      when: ['หน้าแรก', 'หน้าแนะนำสินค้า/ฟีเจอร์ใหม่', 'หน้า landing ที่ต้องมีปุ่มหลักชัดเจน'],
      not: ['ต้องการวิดีโอพื้นหลัง', 'ต้องการสลับภาพ (carousel)', 'ต้องการฟอร์มสมัครในตัว hero'],
      variants: ['split (มีภาพขวา)', 'center'],
      required: ['title'],
      props: {
        eyebrow: 'string — บรรทัดเล็กเหนือหัวข้อ',
        title: 'string — หัวข้อใหญ่ (1-2 บรรทัด)',
        lede: 'string — คำอธิบาย 1-2 ประโยค',
        bullets: 'array<string> — จุดเด่นสั้น ๆ 2-4 ข้อ (มีเครื่องหมายถูก)',
        actions: 'array<{label,href,variant?}> — ปุ่ม 1-2 ปุ่ม',
        note: 'string — หมายเหตุเล็กใต้ปุ่ม',
        side: "'demo' | 'none' — แสดงภาพ mock ด้านขวาไหม",
        align: "'split' | 'center'",
      },
    },
    render(p) {
      const center = p.align === 'center';
      return (
        <Sec tone={p.tone === 'surface' ? 'surface' : 'bg'} pad="lg">
          <div className={`lc-hero${center ? ' lc-hero--center' : ''}`}>
            <div className="lc-hero__text">
              <Stack gap={4}>
                {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
                <H level={1}>{p.title}</H>
                {p.lede ? <Lede>{p.lede}</Lede> : null}
                {p.bullets && p.bullets.length ? (
                  <ul className="lc-hero__bullets">
                    {p.bullets.map((b: string, i: number) => (
                      <li key={i}><Ico name="check" size={16} />{b}</li>
                    ))}
                  </ul>
                ) : null}
                {p.actions && p.actions.length ? (
                  <Row cls="lc-hero__actions">
                    {p.actions.map((a: any, i: number) => (
                      <Btn key={i} href={a.href} variant={a.variant || (i === 0 ? 'brand' : 'ghost')} size="lg">
                        {a.label}
                      </Btn>
                    ))}
                  </Row>
                ) : null}
                {p.note ? <Small>{p.note}</Small> : null}
              </Stack>
            </div>

            {p.side !== 'none' && !center ? (
              <div className="lc-hero__art" aria-hidden="true">
                <div className="lc-mock">
                  <div className="lc-mock__bar"><i /><i /><i /><span /></div>
                  <div className="lc-mock__body">
                    <div className="lc-mock__side">
                      <span className="is-on" /><span /><span /><span /><span />
                    </div>
                    <div className="lc-mock__main">
                      <div className="lc-mock__row">
                        <div className="lc-mock__pill" /><div className="lc-mock__pill is-brand" />
                      </div>
                      <div className="lc-mock__chart">
                        {[38, 62, 46, 78, 58, 92, 71].map((h, i) => (
                          <span key={i} style={{ height: `${h}%` }} className={i === 5 ? 'is-brand' : ''} />
                        ))}
                      </div>
                      <div className="lc-mock__cards">
                        <div /><div /><div />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </Sec>
      );
    },
  },

  /* ------------------------------------------------------------------ CTA */
  CTA: {
    meta: {
      name: 'CTA',
      group: 'chrome',
      what: 'กล่องชวนทำอะไรสักอย่าง ปิดท้ายหน้า (พื้นสีแบรนด์ + ปุ่ม)',
      when: ['ปิดท้ายหน้าด้วยการชวนสมัคร/ทดลอง/ติดต่อ'],
      not: ['ต้องการฟอร์มหลายช่อง', 'ต้องการนับถอยหลังหรือของรางวัล'],
      required: ['title'],
      props: {
        title: 'string — หัวข้อชวน',
        text: 'string — คำอธิบายสั้น',
        actions: 'array<{label,href,variant?}> — ปุ่ม 1-2 ปุ่ม',
        note: 'string — หมายเหตุเล็ก',
      },
    },
    render(p) {
      return (
        <Sec pad="sm">
          <div className="lc-cta">
            <Stack gap={3}>
              <H level={2}>{p.title}</H>
              {p.text ? <P>{p.text}</P> : null}
              {p.actions && p.actions.length ? (
                <Row cls="lc-cta__actions">
                  {p.actions.map((a: any, i: number) => (
                    <Btn key={i} href={a.href} variant={i === 0 ? 'brand' : 'ghost'} size="lg">{a.label}</Btn>
                  ))}
                </Row>
              ) : null}
              {p.note ? <Small>{p.note}</Small> : null}
            </Stack>
          </div>
        </Sec>
      );
    },
  },

  /* --------------------------------------------------------------- Footer */
  Footer: {
    meta: {
      name: 'Footer',
      group: 'chrome',
      what: 'ท้ายเว็บ: โลโก้ + คำอธิบาย + คอลัมน์ลิงก์ + ลิขสิทธิ์',
      when: ['ทุกหน้าที่ยาวพอ', 'ต้องการลิงก์นโยบาย/ติดต่อ'],
      not: ['ต้องการ newsletter ฝังฟอร์ม', 'ต้องการแผนที่หรือโซเชียลไอคอนเยอะ'],
      required: [],
      props: {
        brand: 'string — ชื่อเว็บ',
        note: 'string — คำอธิบายสั้น',
        columns: 'array<{title, links:[{label,href}]}> — คอลัมน์ลิงก์',
        copyright: 'string — บรรทัดลิขสิทธิ์',
      },
    },
    render(p) {
      const cols = p.columns || [];
      return (
        <footer className="lc-foot">
          <div className="l-wrap">
            <div className="lc-foot__top">
              <div className="lc-foot__brand">
                <span className="lc-nav__mark" aria-hidden="true"><i /><i /><i /><i /></span>
                <b>{p.brand || 'Loom'}</b>
                {p.note ? <Small>{p.note}</Small> : null}
              </div>
              {cols.length ? (
                <div className="lc-foot__cols">
                  {cols.map((c: any, i: number) => (
                    <div key={i} className="lc-foot__col">
                      <span className="lc-foot__head">{c.title}</span>
                      {(c.links || []).map((l: any, j: number) => (
                        <a key={j} href={l.href}>{l.label}</a>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <hr className="l-divider" />
            <div className="lc-foot__bottom">
              <Small>{p.copyright || `© ${new Date().getFullYear()} Loom`}</Small>
              <Small>{p.tagline || 'หน้าเว็บนี้ประกอบจาก component ใน DB — ไม่ต้อง deploy'}</Small>
            </div>
          </div>
        </footer>
      );
    },
  },

  /* ---------------------------------------------------------------- Group */
  Group: {
    meta: {
      name: 'Group',
      group: 'layout',
      what: 'กล่องจัดวาง: เอาหลาย block มาเรียงเป็นคอลัมน์/กริด',
      when: ['ต้องการวาง 2-3 block คู่กันในแถวเดียว', 'ต้องการคุมระยะห่างระหว่างกลุ่ม'],
      not: ['ต้องการ layout ซับซ้อนแบบ masonary', 'ต้องการสลับคอลัมน์ตามขนาดจอแบบละเอียด'],
      variants: ['cols 2', 'cols 3'],
      required: [],
      props: {
        cols: '2 | 3 — จำนวนคอลัมน์ (ไม่ใส่ = เรียงลงมา)',
        gap: 'number — ระยะห่าง (สเกล 1-8)',
        width: "'default' | 'narrow' | 'wide'",
        tone: "'bg' | 'surface' | 'surface-2'",
        pad: "'sm' | 'md' | 'lg' | 'none'",
        children: 'blocks — block ลูกที่อยู่ในกล่องนี้',
      },
    },
    render(p) {
      return (
        <Sec width={p.width} tone={p.tone} pad={p.pad || 'none'}>
          {p.cols ? (
            <Grid cols={p.cols}>{p.children}</Grid>
          ) : (
            <Stack gap={p.gap || 6}>{p.children}</Stack>
          )}
        </Sec>
      );
    },
  },
};

export default chrome;
