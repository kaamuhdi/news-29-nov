// The World in One Day — Sunday, 29 November 2026.
// A newspaper front-page poster drawn from scratch with Node's standard
// library only: a tiny raster canvas, a hand-built 5x7 bitmap font and a
// minimal PNG encoder. Writes /output/entry.png (1024x1024).
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';

const W = 1024;
const H = 1024;

// ---------------------------------------------------------------- font ----
// 5x7 bitmap glyphs, one row per string, '1' = ink. Uppercase, digits and
// the punctuation this poster needs; anything else renders blank.
const FONT: Record<string, string[]> = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01111'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '00010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '10101', '01010'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  ',': ['00000', '00000', '00000', '00000', '00100', '00100', '01000'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  ';': ['00000', '01100', '01100', '00000', '01100', '00100', '01000'],
  "'": ['00100', '00100', '01000', '00000', '00000', '00000', '00000'],
  '"': ['01010', '01010', '00000', '00000', '00000', '00000', '00000'],
  '-': ['00000', '00000', '00000', '01110', '00000', '00000', '00000'],
  '(': ['00010', '00100', '01000', '01000', '01000', '00100', '00010'],
  ')': ['01000', '00100', '00010', '00010', '00010', '00100', '01000'],
  '/': ['00001', '00010', '00010', '00100', '01000', '01000', '10000'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  '&': ['01100', '10010', '10100', '01000', '10101', '10010', '01101'],
  '!': ['00100', '00100', '00100', '00100', '00100', '00000', '00100'],
  '?': ['01110', '10001', '00001', '00110', '00100', '00000', '00100'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '=': ['00000', '00000', '11111', '00000', '11111', '00000', '00000'],
  '•': ['00000', '00000', '01100', '01100', '01100', '00000', '00000'],
};
const BLANK = ['00000', '00000', '00000', '00000', '00000', '00000', '00000'];

// -------------------------------------------------------------- canvas ----
type RGB = [number, number, number];

class Canvas {
  readonly w: number;
  readonly h: number;
  readonly px: Uint8Array; // RGB, row-major

  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.px = new Uint8Array(w * h * 3);
  }

  fill(c: RGB): void {
    for (let i = 0; i < this.px.length; i += 3) {
      this.px[i] = c[0];
      this.px[i + 1] = c[1];
      this.px[i + 2] = c[2];
    }
  }

  set(x: number, y: number, c: RGB): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 3;
    this.px[i] = c[0];
    this.px[i + 1] = c[1];
    this.px[i + 2] = c[2];
  }

  rect(x: number, y: number, w: number, h: number, c: RGB): void {
    const x0 = Math.max(0, x);
    const y0 = Math.max(0, y);
    const x1 = Math.min(this.w, x + w);
    const y1 = Math.min(this.h, y + h);
    for (let yy = y0; yy < y1; yy++) {
      for (let xx = x0; xx < x1; xx++) {
        const i = (yy * this.w + xx) * 3;
        this.px[i] = c[0];
        this.px[i + 1] = c[1];
        this.px[i + 2] = c[2];
      }
    }
  }

  // Outline of a rectangle, 1px, drawn inside the given box.
  frame(x: number, y: number, w: number, h: number, c: RGB): void {
    this.rect(x, y, w, 1, c);
    this.rect(x, y + h - 1, w, 1, c);
    this.rect(x, y, 1, h, c);
    this.rect(x + w - 1, y, 1, h, c);
  }

  char(x: number, y: number, ch: string, s: number, c: RGB): void {
    const g = FONT[ch] ?? BLANK;
    for (let r = 0; r < 7; r++) {
      const row = g[r]!;
      for (let col = 0; col < 5; col++) {
        if (row[col] === '1') this.rect(x + col * s, y + r * s, s, s, c);
      }
    }
  }

  text(x: number, y: number, str: string, s: number, c: RGB): number {
    let cx = x;
    for (const ch of str) {
      this.char(cx, y, ch, s, c);
      cx += 6 * s;
    }
    return cx - x - s; // width without the trailing gap
  }

  centered(y: number, str: string, s: number, c: RGB, x0: number, x1: number): void {
    const w = this.textWidth(str, s);
    this.text(x0 + Math.round((x1 - x0 - w) / 2), y, str, s, c);
  }

  // Draw text so its right edge lands at x1.
  rightAligned(x1: number, y: number, str: string, s: number, c: RGB): void {
    this.text(x1 - this.textWidth(str, s), y, str, s, c);
  }

  textWidth(str: string, s: number): number {
    if (str.length === 0) return 0;
    return str.length * 6 * s - s;
  }

  // Greedy word wrap to a pixel width; returns the lines.
  wrap(str: string, s: number, maxW: number): string[] {
    const words = str.split(' ');
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const next = line === '' ? word : `${line} ${word}`;
      if (this.textWidth(next, s) <= maxW || line === '') line = next;
      else {
        lines.push(line);
        line = word;
      }
    }
    if (line !== '') lines.push(line);
    return lines;
  }
}

// ----------------------------------------------------------------- png ----
const CRC_TABLE: Uint32Array = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, 'ascii'), data])), 8 + data.length);
  return out;
}

function encodePng(cv: Canvas): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(cv.w, 0);
  ihdr.writeUInt32BE(cv.h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type 2 = RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  const raw = Buffer.alloc((cv.w * 3 + 1) * cv.h);
  for (let y = 0; y < cv.h; y++) {
    raw[y * (cv.w * 3 + 1)] = 0; // filter: none
    Buffer.from(cv.px.buffer, y * cv.w * 3, cv.w * 3).copy(raw, y * (cv.w * 3 + 1) + 1);
  }
  const idat = deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// --------------------------------------------------------------- palette --
const PAPER: RGB = [246, 241, 231];
const PANEL: RGB = [255, 253, 246];
const INK: RGB = [20, 20, 20];
const MUTED: RGB = [90, 84, 72];
const RED: RGB = [166, 27, 27];
const BLUE: RGB = [29, 78, 137];
const TEAL: RGB = [14, 110, 96];
const GOLD: RGB = [150, 108, 32];
const DARK: RGB = [24, 32, 44];
const WHITE: RGB = [255, 255, 255];
const RULE: RGB = [200, 190, 170];

// -------------------------------------------------------------- stories ---
// Six stories of Sunday 29 November 2026, each verified against reporting
// published that day (outlets named in the footer).
interface Story {
  kicker: string;
  color: RGB;
  headline: string;
  body: string;
}

const STORIES: Story[] = [
  {
    kicker: 'UKRAINE - A WEEK OF FIRE',
    color: RED,
    headline: 'A WEEK OF FIRE OVER UKRAINE',
    body: "ZELENSKYY: RUSSIA FIRED 1,960 DRONES, 1,600 BOMBS AND 8 MISSILES IN A WEEK. SUBSTATIONS HIT IN FIVE REGIONS.",
  },
  {
    kicker: 'MYANMAR - STRIKES ON CIVILIANS',
    color: [122, 32, 32],
    headline: '49 KILLED IN MYANMAR STRIKES',
    body: 'A WEDDING IN MOBYE AND A MARKET IN MRAUK-U WERE HIT; MORE THAN 90 WOUNDED, CHILDREN AMONG THE DEAD.',
  },
  {
    kicker: 'TAIWAN - LOCAL ELECTIONS',
    color: BLUE,
    headline: 'TAIWAN: DPP DOUBLES ITS SEATS',
    body: 'RULING PARTY TAKES 10 OF 22 POSTS; KMT KEEPS TAIPEI AS CHIANG WAN-AN WINS 53.7%.',
  },
  {
    kicker: 'FALKLANDS - SEA-LAW COURT',
    color: TEAL,
    headline: 'COURT SIDES WITH UK ON FALKLANDS OIL',
    body: "SEA-LAW TRIBUNAL VOTES 18-3 AGAINST ARGENTINA'S BID TO HALT SEA LION DRILLING.",
  },
  {
    kicker: 'TECH - OPENAI V APPLE',
    color: GOLD,
    headline: 'OPENAI COUNTERSUES APPLE',
    body: 'OPENAI ACCUSES APPLE OF TAKING TRADE SECRETS AND PRESSURING SUPPLIERS; APPLE CALLS IT A DISTRACTION.',
  },
];

// --------------------------------------------------------------- layout ---
function drawPoster(): Canvas {
  const cv = new Canvas(W, H);
  cv.fill(PAPER);

  // ---- masthead ----
  cv.centered(30, 'THE WORLD IN ONE DAY', 7, INK, 0, W);
  cv.centered(96, 'SUNDAY, 29 NOVEMBER 2026', 3, RED, 0, W);
  cv.rect(28, 130, 968, 3, INK);
  cv.rect(28, 136, 968, 1, INK);

  // ---- lead story: Spain votes ----
  const leadY = 148;
  const leadH = 240;
  cv.rect(28, leadY, 968, leadH, PANEL);
  cv.frame(28, leadY, 968, leadH, INK);
  cv.rect(28, leadY, 10, leadH, RED);
  cv.text(56, leadY + 16, 'LEAD STORY - SPAIN', 2, RED);
  const leadHead = cv.wrap('SPAIN VOTES AS FAR RIGHT EYES POWER', 5, 644);
  let y = leadY + 44;
  for (const line of leadHead) {
    cv.text(56, y, line, 5, INK);
    y += 40;
  }
  y += 6;
  const leadDeck = cv.wrap(
    "POLLS POINT TO A CONSERVATIVE WIN, BUT THE PEOPLE'S PARTY WOULD NEED FAR-RIGHT VOX TO GOVERN. 350 SEATS AT STAKE; 176 FOR A MAJORITY.",
    3,
    644,
  );
  for (const line of leadDeck) {
    cv.text(56, y, line, 3, MUTED);
    y += 25;
  }

  // Lead side panel: the number that decides the night.
  const sideX = 716;
  const sideW = 968 - (sideX - 28);
  cv.rect(sideX, leadY, sideW, leadH, BLUE);
  cv.centered(leadY + 22, '176', 8, WHITE, sideX, sideX + sideW);
  cv.centered(leadY + 96, 'SEATS FOR A', 2, WHITE, sideX, sideX + sideW);
  cv.centered(leadY + 116, 'MAJORITY', 2, WHITE, sideX, sideX + sideW);
  cv.rect(sideX + 52, leadY + 146, sideW - 104, 1, [140, 170, 205]);
  cv.centered(leadY + 162, '350 SEATS IN', 2, [214, 226, 240], sideX, sideX + sideW);
  cv.centered(leadY + 182, 'THE CONGRESS', 2, [214, 226, 240], sideX, sideX + sideW);
  cv.centered(leadY + 208, 'POLLS CLOSE 8 PM', 2, [232, 196, 110], sideX, sideX + sideW);

  // ---- story grid: 5 cards + the day in numbers ----
  const gridY = 404;
  const colW = 476;
  const rowH = 166;
  const gap = 14;
  const colX = [28, 28 + colW + gap];

  for (let i = 0; i < STORIES.length; i++) {
    const s = STORIES[i]!;
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = colX[col]!;
    const yy = gridY + row * (rowH + gap);
    cv.rect(x, yy, colW, rowH, PANEL);
    cv.frame(x, yy, colW, rowH, INK);
    cv.rect(x, yy, colW, 6, s.color);
    cv.text(x + 16, yy + 18, s.kicker, 2, s.color);
    const head = cv.wrap(s.headline, 3, colW - 32);
    let hy = yy + 44;
    for (const line of head.slice(0, 2)) {
      cv.text(x + 16, hy, line, 3, INK);
      hy += 25;
    }
    const body = cv.wrap(s.body, 2, colW - 32);
    let by = hy + 6;
    for (const line of body.slice(0, 3)) {
      cv.text(x + 16, by, line, 2, MUTED);
      by += 16;
    }
  }

  // Sixth cell: the day in numbers.
  const nx = colX[1]!;
  const ny = gridY + 2 * (rowH + gap);
  cv.rect(nx, ny, colW, rowH, DARK);
  cv.text(nx + 16, ny + 16, 'THE DAY IN NUMBERS', 2, [232, 196, 110]);
  const nums: [string, string][] = [
    ['176', 'SEATS FOR A SPANISH MAJORITY'],
    ['1,960', 'DRONES AT UKRAINE IN A WEEK'],
    ['49', 'KILLED IN MYANMAR STRIKES'],
    ['18-3', 'TRIBUNAL VOTE ON FALKLANDS OIL'],
  ];
  let ry = ny + 48;
  for (const [n, label] of nums) {
    cv.rightAligned(nx + 84, ry, n, 2, [232, 196, 110]);
    cv.text(nx + 96, ry, label, 2, WHITE);
    ry += 27;
  }

  // ---- footer ----
  cv.rect(28, 944, 968, 1, RULE);
  cv.centered(958, 'SOURCES: REUTERS • AP • ANI • FOCUS TAIWAN • UN NEWS', 2, MUTED, 0, W);
  cv.centered(980, 'ALL STORIES FROM REPORTS PUBLISHED ON 29 NOVEMBER 2026', 2, MUTED, 0, W);

  return cv;
}

// ------------------------------------------------------------------ main --
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(outDir, { recursive: true });
const png = encodePng(drawPoster());
writeFileSync(join(outDir, 'entry.png'), png);
console.log(`wrote ${join(outDir, 'entry.png')}: ${png.length} bytes, 1024x1024 PNG`);
