import type { Entry, Meta } from './types';
import chrome from './groups/chrome';
import marketing from './groups/marketing';
import content from './groups/content';

const groups = [chrome, marketing, content];

export const REG: Record<string, Entry> = Object.assign({}, ...groups);

export const CATALOG: Meta[] = Object.values(REG).map((e) => e.meta);

export const GROUP_NAMES = Array.from(new Set(CATALOG.map((m) => m.group)));

export function catalogFor(group?: string): Meta[] {
  return group ? CATALOG.filter((m) => m.group === group) : CATALOG;
}
