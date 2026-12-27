import { LedState } from '../types';

/** Firmware mesh từ phiên bản này trở lên mới nhận lệnh fan= */
export const FAN_MIN_MESH_FW = 2;

/** Từ nhiệt độ này đèn tự ép quạt 100%, kể cả khi đang chỉnh tay (fanFullTemp trong firmware) */
export const FAN_OVERHEAT_C = 65;

/**
 * Mức quạt tự động theo độ sáng - PHẢI khớp FAN_LIGHT_* / FAN_DUTY_* trong
 * Config.h của firmware. % sáng = kênh sáng nhất × độ sáng tổng.
 */
export function autoFanLevel(s: Pick<LedState, 'power' | 'r' | 'g' | 'b' | 'cw' | 'bri'>): number {
  if (!s.power) return 0;
  const light = (Math.max(s.r, s.g, s.b, s.cw) * s.bri) / 100;
  if (light <= 0) return 0;
  if (light <= 50) return 20;
  if (light <= 80) return 30;
  return 50;
}
