import React from 'react';
import type { Block, Ctx } from './types';
import { REG } from './registry';

function Missing({ type }: { type: string }) {
  if (process.env.NODE_ENV === 'production' && process.env.LOOM_SHOW_MISSING !== '1') return null;
  return (
    <div style={{ padding: 16, border: '1px dashed var(--line-2)', borderRadius: 12, color: 'var(--ink-3)', fontSize: 13 }}>
      ไม่มี component ชื่อ <b>{type}</b> ใน design system — ดูรายการที่มีได้ที่ /api/mcp → ds_catalog
    </div>
  );
}

function One({ b, ctx }: { b: Block; ctx: Ctx }) {
  const entry = REG[b.type];
  if (!entry) return <Missing type={b.type} />;
  const children = b.children && b.children.length ? <Render blocks={b.children} ctx={ctx} /> : null;
  return <>{entry.render({ ...(b.props || {}), children }, ctx)}</>;
}

export function Render({ blocks, ctx = {} }: { blocks?: Block[]; ctx?: Ctx }) {
  if (!blocks || !blocks.length) return null;
  return (
    <>
      {blocks.map((b, i) => (
        <One key={b.id || `${b.type}-${i}`} b={b} ctx={ctx} />
      ))}
    </>
  );
}

/** ตรวจ block ก่อนบันทึก: type มีจริง + prop ที่จำเป็นครบ */
export function validateBlocks(blocks: Block[]): string[] {
  const errs: string[] = [];
  const walk = (list: Block[], path: string) => {
    list.forEach((b, i) => {
      const at = `${path}[${i}]`;
      const e = REG[b.type];
      if (!e) { errs.push(`${at}: ไม่มี component "${b.type}"`); return; }
      for (const r of e.meta.required || []) {
        const v = (b.props || {})[r];
        if (v === undefined || v === null || v === '') errs.push(`${at} (${b.type}): ขาด prop "${r}"`);
      }
      if (b.children) walk(b.children, `${at}.children`);
    });
  };
  if (Array.isArray(blocks)) walk(blocks, 'blocks');
  else errs.push('blocks ต้องเป็น array');
  return errs;
}
