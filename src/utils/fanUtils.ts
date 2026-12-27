import { LedState } from '../types';

/** Firmware mesh từ phiên bản này trở lên mới nhận lệnh fan= */
export const FAN_MIN_MESH_FW = 2;

/** Đèn có đang bật không. Quạt chỉ theo công tắc này, không theo độ sáng hay nhiệt độ. */
export function isLightOn(s: Pick<LedState, 'power'>): boolean {
  return s.power === 1;
}
