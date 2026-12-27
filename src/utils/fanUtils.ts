import { LedState } from '../types';

/** Firmware mesh từ phiên bản này trở lên mới nhận lệnh fan= */
export const FAN_MIN_MESH_FW = 2;

/** Từ nhiệt độ này đèn tự ép quạt 100%, kể cả khi khách đặt thấp hơn (fanFullTemp trong firmware) */
export const FAN_OVERHEAT_C = 65;

/** Đèn có đang sáng không. Đèn tắt thì quạt nghỉ (giống _fanLightOn trong firmware). */
export function isLightOn(s: Pick<LedState, 'power' | 'r' | 'g' | 'b' | 'cw' | 'bri'>): boolean {
  return s.power === 1 && s.bri > 0 && Math.max(s.r, s.g, s.b, s.cw) > 0;
}
