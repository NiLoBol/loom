# PLAN — Loom (design-system CMS)

## เป้าหมาย
พิสูจน์ว่า "design system + DB→component" ไม่ได้แปลว่า UI แพ้:
- **โค้ด** = design system (design tokens + component ที่มี variant + metadata บอกว่าใช้เมื่อไหร่)
- **DB** = หน้าเว็บประกอบจาก component + เนื้อหา → สร้างหน้าใหม่/แก้ข้อความได้ **ไม่ต้อง deploy**
- **AI** อ่าน catalog (component + when/not + props) แล้วเลือก "ใช้ของเดิม" หรือ "สร้างใหม่" ตามกติกาในสกิล

## สถาปัตยกรรม
```
AI/MCP  ──POST /api/mcp (JSON-RPC)──►  pages/content/settings  ──► MongoDB (db: loom)
คนดูเว็บ ──GET /<slug>──────────────►  render: page.blocks[] → REG[type] → component
```
- 1 request = 1 doc อ่าน + render (cache unstable_cache tag `page:<slug>`, invalidate ตอนเขียน)
- ไม่มี runtime codegen / ไม่ eval โค้ดจาก DB — component ใหม่ = เพิ่มไฟล์ใน `src/ds/groups/*` + deploy 1 ครั้ง

## ไฟล์
```
src/ds/tokens.css      design tokens (สี/ระยะ/ฟอนต์/radius/shadow) + base + utilities
src/ds/kit.tsx         primitives: Sec, Wrap, Stack, Grid, Btn, H, Eyebrow, Badge, Card, Media, Ico
src/ds/types.ts        Block, Meta, Entry, Group
src/ds/render.tsx      renderer: blocks[] → component (รองรับ children/Group)
src/ds/registry.ts     รวม group files → REG + CATALOG
src/ds/groups/hero.tsx       Nav, Hero, CTA, Footer
src/ds/groups/marketing.tsx  FeatureGrid, StatRow, LogoCloud, Steps, PricingTable, Testimonial, FAQ, Compare
src/ds/groups/content.tsx    CardGrid, ArticleList, Prose, Gallery, Table
src/lib/db.ts pages.ts mcp.ts
src/app/[[...slug]]/page.tsx   ทุกหน้าเว็บ render จาก DB
src/app/api/mcp/route.ts       MCP JSON-RPC (~14 tools)
src/app/api/health/route.ts    db + counts
scripts/deploy.js  scripts/seed.js
data/seed/*.json                เนื้อหาหน้าเดโม
```

## MCP tools (v1)
`ping` · `ds_catalog` · `ds_validate` · `page_list` · `page_get` · `page_create` · `page_update`
· `page_publish` · `content_list` · `content_upsert` · `settings_get` · `settings_set` · `stats`

## เกณฑ์เสร็จ (ตรวจได้)
1. `GET /api/health` = 200, `{db:"ok", pages:N, components:17}` บน Vercel
2. เปิด `/` `/pricing` `/blog` `/why` ได้ 200 + เห็นเนื้อหาจริง (ไม่ใช่หน้า error)
3. `page_create` หน้าใหม่ผ่าน MCP → เปิด URL ได้ทันที **โดยไม่ deploy ซ้ำ** (พิสูจน์ข้อ اصلی)
4. `ds_catalog` คืน component + when/not + props ครบ (ให้ AI รู้ว่าใช้อันไหน)
5. สกรีนช็อตหน้าเว็บจริงจากมือถือดูดี (ไม่ล้น/ไม่ทับ) — เทียบกับเดโมเก่าได้

## สถานะ
- [x] foundation (tokens/kit/types/render/store/api) — เสร็จ
- [x] groups: chrome / marketing / content = 18 component (ซัพเขียน marketing กับ content ตามสัญญาใน types.ts)
- [x] deploy: **VM + Coolify + git** (`loom.131199999.xyz`, app `siobxf8tb2owyqcacve6zaoo`, repo `NiLoBol/loom`) — 2026-11-29
- [x] seed 7 หน้า + 3 บทความ ผ่าน MCP → 200 ทุกหน้า, ไม่มี deploy คั่น (พิสูจน์ "ไม่ต้อง deploy")
- [x] สกิล `loom-ds` (กติกา reuse vs new + วงจร deploy + กับดัก)
- [ ] ต่อยอด: admin ให้คนแก้หน้า · preview/draft · contrast ของข้อความเล็ก
