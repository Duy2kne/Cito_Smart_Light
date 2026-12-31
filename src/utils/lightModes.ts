// Mức sáng & chế độ màu của phím 50% / 80% / 100% trên remote.
// PHẢI GIỐNG HỆT bảng IR_LEVELS trong IrRemote.h: đèn không nhớ "đang ở chế độ
// nào" mà dò ngược từ màu, lệch 1% là remote và app không nhận ra chế độ của nhau.

export const LIGHT_LEVELS = [50, 80, 100] as const;
export type LightLevel = (typeof LIGHT_LEVELS)[number];

export interface LightMix {
  r: number;
  g: number;
  b: number;
  cw: number;
}

type Mix = [r: number, g: number, b: number, cw: number];

export const LIGHT_MODES: { name: string; mix: Record<LightLevel, Mix> }[] = [
  { name: 'Standard', mix: { 50: [38, 34, 29, 50], 80: [60, 54, 46, 80], 100: [75, 68, 57, 100] } },
  { name: 'Fresh', mix: { 50: [34, 48, 27, 50], 80: [54, 77, 43, 80], 100: [68, 96, 54, 100] } },
  { name: 'Natural', mix: { 50: [36, 43, 36, 50], 80: [57, 69, 57, 80], 100: [71, 86, 71, 100] } },
  { name: 'Gorgeous', mix: { 50: [50, 32, 36, 50], 80: [80, 51, 57, 80], 100: [100, 64, 71, 100] } },
  { name: 'Charmed Blue', mix: { 50: [7, 7, 50, 0], 80: [11, 11, 80, 0], 100: [14, 14, 100, 0] } },
];

export function getLightMix(level: LightLevel, mode: number): LightMix {
  const [r, g, b, cw] = LIGHT_MODES[mode].mix[level];
  return { r, g, b, cw };
}

/** Màu đang có thuộc mức / chế độ nào; null = màu tự pha */
export function findLightMode(c: LightMix): { level: LightLevel; mode: number } | null {
  for (const level of LIGHT_LEVELS) {
    for (let mode = 0; mode < LIGHT_MODES.length; mode++) {
      const m = getLightMix(level, mode);
      if (m.r === c.r && m.g === c.g && m.b === c.b && m.cw === c.cw) return { level, mode };
    }
  }
  return null;
}

/** Mức gần nhất với độ sáng hiện tại (kênh sáng nhất, đã nhân độ sáng tổng) */
export function nearestLightLevel(brightness: number): LightLevel {
  return LIGHT_LEVELS.reduce((best, l) =>
    Math.abs(l - brightness) < Math.abs(best - brightness) ? l : best
  );
}
