/**
 * store.ts — ที่เก็บเอกสารของ Loom
 * ใช้ GitHub repo เป็น document store (JSON ต่อเอกสาร): อ่าน/เขียนผ่าน Contents API
 * ข้อดี: เห็นประวัติทุกครั้งที่แก้ (commit) = ย้อนกลับได้ฟรี, ไม่ต้องมี DB credential
 * (MongoDB ที่มีอยู่ใช้ไม่ได้ — credential หมดอายุ; สลับกลับได้แค่แก้ไฟล์นี้)
 */
const API = 'https://api.github.com';
const REPO = process.env.GH_REPO || 'NiLoBol/loom-data';
const BRANCH = process.env.GH_BRANCH || 'main';

function headers(): Record<string, string> {
  const t = process.env.GH_TOKEN;
  if (!t) throw new Error('GH_TOKEN is not set');
  return {
    Authorization: `Bearer ${t}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'loom-ds',
  };
}

function url(path: string) {
  return `${API}/repos/${REPO}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;
}

async function get(path: string): Promise<{ sha: string; content: string } | null> {
  const r = await fetch(`${url(path)}?ref=${BRANCH}`, { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`gh get ${path}: ${r.status} ${await r.text()}`);
  const j: any = await r.json();
  return { sha: j.sha, content: j.content || '' };
}

export async function readJson<T = any>(path: string): Promise<T | null> {
  const f = await get(path);
  if (!f || !f.content) return null;
  try {
    return JSON.parse(Buffer.from(f.content, 'base64').toString('utf8')) as T;
  } catch {
    return null;
  }
}

export async function writeJson(path: string, data: any, message: string) {
  const old = await get(path).catch(() => null);
  const body: any = {
    message,
    branch: BRANCH,
    content: Buffer.from(JSON.stringify(data, null, 2), 'utf8').toString('base64'),
  };
  if (old?.sha) body.sha = old.sha;
  const r = await fetch(url(path), { method: 'PUT', headers: headers(), body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`gh put ${path}: ${r.status} ${await r.text()}`);
  const j: any = await r.json();
  return { path, sha: j.content?.sha };
}

export async function listDir(dir: string): Promise<string[]> {
  const r = await fetch(url(dir), { headers: headers(), cache: 'no-store' });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(`gh list ${dir}: ${r.status}`);
  const j: any = await r.json();
  return (Array.isArray(j) ? j : []).filter((x) => x.type === 'file').map((x) => x.name);
}

export async function removeFile(path: string, message: string) {
  const old = await get(path);
  if (!old?.sha) return { deleted: false };
  const r = await fetch(url(path), {
    method: 'DELETE',
    headers: headers(),
    body: JSON.stringify({ message, sha: old.sha, branch: BRANCH }),
  });
  if (!r.ok) throw new Error(`gh del ${path}: ${r.status}`);
  return { deleted: true };
}

export const REPO_NAME = REPO;
