# AGENTS.md — Loom (design-system CMS)

> อ่านไฟล์นี้ก่อนเริ่มงาน · ต้องสั้น (≤ ~60 บรรทัด) · รายละเอียดอยู่ PLAN.md / LESSONS.md

## เป้าหมาย
เว็บ CMS ที่ **หน้าตาอยู่ในโค้ด (design system) และหน้าการประกอบอยู่ใน DB**:
AI อ่าน `ds_catalog` → เลือก component เดิมหรือสร้างใหม่ → `page_create` → ขึ้นเว็บทันที ไม่ต้อง deploy
*(โปรเจกต์ทดลอง ต่อจากบทเรียน Tessera: เพดานหน้าตาอยู่ที่ "ของที่มีในโค้ด" ไม่ใช่ "ที่เก็บหน้า")*

## เสร็จเมื่อ (v0.1)
- [ ] `GET /api/health` = 200 `{db:"ok", pages:N, components:18}`
- [ ] `/` `/why` `/pricing` `/blog` + บทความ 3 หน้า เปิดได้ 200
- [ ] `page_create` หน้าใหม่ผ่าน MCP → เปิด URL ได้โดยไม่ deploy ซ้ำ
- [ ] `ds_catalog` มี when/not/props ครบทุกตัว

## แผนที่: งานแบบไหน → ไฟล์ไหน
- เพิ่ม/แก้ component → `src/ds/groups/{chrome,marketing,content}.tsx` (+ `.css` ข้างกัน) และใส่ `meta` (what/when/not/props/required)
- design token (สี/ระยะ/ฟอนต์/radius) → `src/ds/tokens.css` · override ทั้งเว็บได้ที่ DB `settings.tokens`
- renderer (blocks → component) → `src/ds/render.tsx` · registry → `src/ds/registry.ts`
- data layer → `src/lib/pages.ts` (page + settings), `src/lib/content.ts` (content/post)
- MCP tools → `src/lib/mcp.ts` (เพิ่ม tool ที่นี่) + route `src/app/api/mcp/route.ts`
- หน้าเว็บทั้งหมด → `src/app/[[...slug]]/page.tsx` (ทุกอย่าง render จาก DB)
- seed/เนื้อหาเดโม → `scripts/seed.js` · deploy → `scripts/deploy.js` (Vercel REST)
- สกิลงานนี้ → skill `loom-ds` (กติกา reuse vs new + loop ตรวจรับ)

## คำสั่งที่ใช้บ่อย
- deploy: `run_js file='projects/loom/scripts/deploy.js'` แล้ว poll `/v13/deployments/<id>`
- seed: `run_js file='projects/loom/scripts/seed.js' args={base:'https://loom-ds.vercel.app'}`
- live: https://loom-ds.vercel.app · MCP: `POST /api/mcp` (Bearer = secret `AGENT_API_TOKEN`)
- DB: MongoDB Atlas, database `loom` · collections `pages`, `content`, `settings`
- build บนมือถือไม่ได้ (ไม่มี node/npm) → Vercel build จากไฟล์

## กติกาเหล็ก
1. **ห้ามยัด HTML/CSS ดิบลง DB** — ถ้าไม่มี component ที่ตรงงาน ให้เพิ่ม component ในโค้ด + deploy 1 ครั้ง
2. ทุก component ต้องมี `meta.when` และ `meta.not` (สัญญาณว่าเมื่อไหร่ต้องสร้างใหม่) + `required`
3. ใช้ token จาก `tokens.css` เท่านั้น (ห้าม hard-code hex ใน component)
4. component = server component (ห้าม `use client`/hook ถ้าไม่จำเป็นจริง)
5. แก้หน้า = `page_get` → แก้ blocks → `page_update` (ส่ง blocks ทั้งชุด) อย่าเขียนทับด้วยของที่ไม่ได้อ่านมาก่อน

## กับดัก
- `unstable_cache` ต้องได้ plain object — ห้ามคืน `_id`/ObjectId (ตัดออกก่อน)
- `$set` ด้วยค่า `undefined` → Mongo error (code กรอง undefined ออกแล้ว อย่าถอด)
- Vercel `*.vercel.app` ติด SSO → `PATCH /v9/projects/loom-ds {"ssoProtection":null}` หรือใช้โดเมนเอง
- deploy ด้วย REST ต้องส่ง `files:[{file,data}]` ครบทุกไฟล์ที่ build ใช้ (เพิ่มไฟล์ใหม่ = เพิ่มใน `scripts/deploy.js` ด้วย)
