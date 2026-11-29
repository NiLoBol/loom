import type { Metadata } from 'next';
import { getSettings } from '@/lib/pages';
import '../ds/tokens.css';
import './brand.css';

export const metadata: Metadata = {
  title: 'Loom — design system CMS',
  description: 'หน้าเว็บที่ประกอบจาก component ใน design system และเก็บใน DB',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let s: any = { theme: 'light', tokens: {} };
  try {
    s = await getSettings();
  } catch {}
  const style: Record<string, string> = {};
  for (const [k, v] of Object.entries(s.tokens || {})) {
    style[k.startsWith('--') ? k : `--${k}`] = String(v);
  }
  return (
    <html lang="th" data-theme={s.theme || 'light'} style={style as any}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@300;400;500;600&family=Trirong:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
