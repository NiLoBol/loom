import { NextResponse } from 'next/server';
import { TOOLS, callTool, cleanBlocks } from '@/lib/mcp';

export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const PROTOCOL = '2024-11-05';

function rpc(id: any, result: any) {
  return NextResponse.json({ jsonrpc: '2.0', id, result });
}
function rpcErr(id: any, code: number, message: string) {
  return NextResponse.json({ jsonrpc: '2.0', id, error: { code, message } });
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    server: 'loom',
    protocol: PROTOCOL,
    auth: 'Authorization: Bearer <LOOM_TOKEN>',
    tools: TOOLS.map((t) => t.name),
  });
}

export async function POST(req: Request) {
  const token = process.env.LOOM_TOKEN;
  const got = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return rpcErr(null, -32000, 'server misconfigured: LOOM_TOKEN missing');
  if (got !== token) return rpcErr(null, -32001, 'unauthorized');

  let body: any;
  try {
    body = await req.json();
  } catch {
    return rpcErr(null, -32700, 'parse error');
  }

  const { id = null, method, params } = body || {};

  try {
    switch (method) {
      case 'initialize':
        return rpc(id, {
          protocolVersion: PROTOCOL,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: 'loom-ds-cms', version: '0.1.0' },
          instructions:
            'Loom = design-system CMS. อ่าน ds_catalog ก่อนประกอบหน้าเสมอ; ถ้าไม่มี component ที่ตรงงานให้สร้างใหม่ในโค้ด (ไม่ใช่ยัด HTML ใน DB)',
        });

      case 'tools/list':
        return rpc(id, { tools: TOOLS });

      case 'tools/call': {
        const name = params?.name;
        const args = params?.arguments || {};
        if (args.blocks) args.blocks = cleanBlocks(args.blocks);
        const out = await callTool(name, args);
        return rpc(id, { content: [{ type: 'text', text: JSON.stringify(out, null, 2) }], isError: false });
      }

      case 'ping':
        return rpc(id, {});

      default:
        if (typeof method === 'string' && method.startsWith('notifications/')) {
          return new NextResponse(null, { status: 204 });
        }
        return rpcErr(id, -32601, 'method not found: ' + method);
    }
  } catch (e: any) {
    return rpc(id, { content: [{ type: 'text', text: 'error: ' + (e?.message || 'unknown') }], isError: true });
  }
}
