import { KEY } from '../keys';

// Клавиатура на экране ТВ (например, в YouTube) — сетка. Печатаем, двигая курсор стрелками и нажимая OK.
export const GRID_CHARS = {
  en: 'abcdefghijklmnopqrstuvwxyz1234567890',
  ru: 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя1234567890',
} as const;

export type Pos = { r: number; c: number };

export function buildGrid(chars: string, cols: number): string[][] {
  const rows: string[][] = [];
  const list = Array.from(chars);
  for (let i = 0; i < list.length; i += cols) rows.push(list.slice(i, i + cols));
  return rows;
}

export function findChar(grid: string[][], ch: string): Pos | null {
  const t = ch.toLowerCase();
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r].indexOf(t);
    if (c >= 0) return { r, c };
  }
  return null;
}

// Сначала вертикаль (с учётом короткой последней строки), затем горизонталь, затем OK.
export function pathTo(grid: string[][], from: Pos, to: Pos): { keys: number[]; end: Pos } {
  const keys: number[] = [];
  let { r, c } = from;
  while (r !== to.r) {
    const step = to.r > r ? 1 : -1;
    r += step;
    keys.push(step > 0 ? KEY.DOWN : KEY.UP);
    c = Math.min(c, grid[r].length - 1);
  }
  while (c !== to.c) {
    const step = to.c > c ? 1 : -1;
    c += step;
    keys.push(step > 0 ? KEY.RIGHT : KEY.LEFT);
  }
  keys.push(KEY.OK);
  return { keys, end: { r, c } };
}
