import React from 'react';

/* ---------- layout ---------- */
export function Sec({ children, width, pad, tone, id }: {
  children?: React.ReactNode;
  width?: 'narrow' | 'default' | 'wide' | 'full';
  pad?: 'sm' | 'md' | 'lg' | 'none';
  tone?: 'bg' | 'surface' | 'surface-2' | 'ink' | 'brand' | 'line-top';
  id?: string;
}) {
  const padCls = pad === 'none' ? 'l-sec--none' : pad === 'sm' ? 'l-sec--sm' : pad === 'lg' ? 'l-sec--lg' : '';
  const toneCls = tone && tone !== 'bg' ? ` l-sec--${tone}` : '';
  const wrapCls = width === 'narrow' ? ' l-wrap--narrow' : width === 'wide' ? ' l-wrap--wide' : width === 'full' ? ' l-wrap--full' : '';
  return (
    <section id={id} className={`l-sec${padCls}${toneCls}`}>
      <div className={`l-wrap${wrapCls}`}>{children}</div>
    </section>
  );
}

export function Stack({ children, gap = 4, cls = '' }: { children?: React.ReactNode; gap?: number; cls?: string }) {
  return <div className={`l-stack l-stack--${gap} ${cls}`}>{children}</div>;
}

export function Row({ children, between, center, cls = '' }: { children?: React.ReactNode; between?: boolean; center?: boolean; cls?: string }) {
  return <div className={`l-row${between ? ' l-row--between' : ''}${center ? ' l-row--center' : ''} ${cls}`}>{children}</div>;
}

export function Grid({ children, cols = 3, cls = '' }: { children?: React.ReactNode; cols?: 2 | 3 | 4 | 'auto'; cls?: string }) {
  return <div className={`l-grid l-grid--${cols} ${cls}`}>{children}</div>;
}

/* ---------- type ---------- */
export function H({ level = 2, children, cls = '' }: { level?: 1 | 2 | 3 | 4; children?: React.ReactNode; cls?: string }) {
  const Tag = (`h${level}` as any) as 'h2';
  return <Tag className={`l-h${level} ${cls}`}>{children}</Tag>;
}

export function Lede({ children }: { children?: React.ReactNode }) {
  return <p className="l-lede">{children}</p>;
}

export function P({ children }: { children?: React.ReactNode }) {
  return <p className="l-p">{children}</p>;
}

export function Eyebrow({ children }: { children?: React.ReactNode }) {
  return <p className="l-eyebrow">{children}</p>;
}

export function Small({ children }: { children?: React.ReactNode }) {
  return <p className="l-small">{children}</p>;
}

/* ---------- surfaces ---------- */
export function Card({ children, variant = 'default', href, cls = '' }: {
  children?: React.ReactNode;
  variant?: 'default' | 'flat' | 'soft' | 'hover';
  href?: string;
  cls?: string;
}) {
  const v = variant === 'default' ? '' : ` l-card--${variant}`;
  const body = <div className={`l-card${v} ${cls}`}>{children}</div>;
  return href ? <a href={href} style={{ display: 'block' }}>{body}</a> : body;
}

export function Badge({ children }: { children?: React.ReactNode }) {
  return <span className="l-badge">{children}</span>;
}

export function Btn({ children, href, variant = 'default', size, external }: {
  children?: React.ReactNode;
  href?: string;
  variant?: 'default' | 'brand' | 'ghost' | 'quiet';
  size?: 'sm' | 'lg';
  external?: boolean;
}) {
  const cls = `l-btn${variant !== 'default' ? ` l-btn--${variant}` : ''}${size ? ` l-btn--${size}` : ''}`;
  if (href) {
    return <a className={cls} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>{children}</a>;
  }
  return <button className={cls} type="button">{children}</button>;
}

export function Media({ src, alt = '', ratio = '16', children }: {
  src?: string; alt?: string; ratio?: '16' | '1' | '4'; children?: React.ReactNode;
}) {
  return <div className={`l-media l-ratio-${ratio}`}>{src ? <img src={src} alt={alt} loading="lazy" /> : children}</div>;
}

/* ---------- icons (stroke, currentColor) ---------- */
const PATHS: Record<string, string> = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  check: 'M4 12.5l5 5L20 6.5',
  bolt: 'M13 2L4.5 13.5H11l-1 8.5 9-12h-6.5L13 2z',
  shield: 'M12 3l7 3v6c0 5-3.2 7.8-7 9-3.8-1.2-7-4-7-9V6l7-3z',
  chart: 'M4 20V10m5 10V5m5 15v-7m5 7V8',
  spark: 'M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
  layers: 'M12 3l9 5-9 5-9-5 9-5zm9 9l-9 5-9-5',
  plug: 'M9 3v6m6-6v6M6 9h12v3a6 6 0 0 1-12 0V9zm6 9v3',
  clock: 'M12 7v5l3.5 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  star: 'M12 3.5l2.6 5.6 6.1.8-4.5 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.9l6.1-.8L12 3.5z',
};

export function Ico({ name = 'spark', size = 20 }: { name?: string; size?: number }) {
  const d = PATHS[name] || PATHS.spark;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export const ICON_NAMES = Object.keys(PATHS);
