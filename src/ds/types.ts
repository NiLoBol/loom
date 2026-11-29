export type Block = {
  id?: string;
  type: string;
  props?: Record<string, any>;
  children?: Block[];
};

export type Ctx = {
  theme?: 'light' | 'dark';
  slug?: string;
};

/** metadata ที่ให้ AI อ่านเพื่อตัดสินใจ "ใช้ของเดิม หรือ สร้างใหม่" */
export type Meta = {
  name: string;
  group: 'layout' | 'marketing' | 'content' | 'commerce' | 'chrome';
  what: string; // หนึ่งบรรทัด: ทำอะไร
  when: string[]; // ใช้เมื่อ…
  not: string[]; // ไม่ควรใช้เมื่อ… (ถ้าตรงนี้ → สร้าง component ใหม่)
  variants?: string[];
  required?: string[];
  props: Record<string, string>; // ชื่อ prop → ชนิด/คำอธิบาย
  data?: 'content'; // component ที่ดึงข้อมูลจาก DB เอง
};

export type Entry = {
  meta: Meta;
  render: (props: any, ctx: Ctx) => any;
};

export type Group = Record<string, Entry>;
