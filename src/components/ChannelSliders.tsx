import { useState, useEffect, useRef } from 'react';
import type { PointerEvent as RPointerEvent, MouseEvent as RMouseEvent } from 'react';
import { Palette, RotateCcw, Power, Copy, Check, SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { getChannelHex, hexToRgbPercent, hueToRgbPercent } from '../utils/colorUtils';

type ChannelKey = 'r' | 'g' | 'b' | 'cw';
type ChannelValues = Record<ChannelKey, number>;

interface ChannelSlidersProps {
  r: number;
  g: number;
  b: number;
  cw: number;
  power?: number;
  onChannelChange: (channel: 'r' | 'g' | 'b' | 'cw', value: number) => void;
  onSetAllChannels?: (value: number) => void;
  onSetRgbCw?: (r: number, g: number, b: number, cw?: number) => void;
  /** Thanh "Tất cả": đổi 4 kênh cùng lúc khi đang kéo (gửi gom lại, không gửi từng nấc) */
  onScaleChannels?: (v: ChannelValues) => void;
  onTogglePower?: () => void;
  /** Nhúng trong khung mô phỏng đèn: không khung riêng, không tiêu đề,
   *  hàng nút nhanh (Bật nguồn / Mặc định 90% / 0% / 100%) nằm dưới 4 kênh */
  embedded?: boolean;
}

interface SingleChannelConfig {
  key: 'r' | 'g' | 'b' | 'cw';
  label: string;
  short: string;
  subLabel: string;
  accentClass: string;
  dotClass: string;
  gradientTrack: (val: number) => string;
  textColor: string;
  glowColor: string;
}

export function ChannelSliders({
  r,
  g,
  b,
  cw,
  power = 1,
  onChannelChange,
  onSetAllChannels,
  onSetRgbCw,
  onScaleChannels,
  onTogglePower,
  embedded = false,
}: ChannelSlidersProps) {
  // Lấy mã Hex thực tế của màu hiện tại
  const currentHex = getChannelHex(r, g, b, cw);
  const [hexInput, setHexInput] = useState(currentHex);
  const [copied, setCopied] = useState(false);
  const [hueValue, setHueValue] = useState(30);
  const [showAdvancedSliders, setShowAdvancedSliders] = useState(true);

  // Đồng bộ mã hex khi các kênh màu thay đổi từ bên ngoài
  useEffect(() => {
    setHexInput(currentHex);
  }, [currentHex]);

  const channels: SingleChannelConfig[] = [
    {
      key: 'r',
      label: 'Màu Đỏ',
      short: 'Đỏ',
      subLabel: 'Ánh sáng đỏ',
      accentClass: 'accent-red-500',
      dotClass: 'bg-red-500 shadow-xs shadow-red-500/50',
      gradientTrack: (val) =>
        `linear-gradient(to right, #ef4444 0%, #ef4444 ${val}%, rgba(120, 120, 130, 0.25) ${val}%, rgba(120, 120, 130, 0.25) 100%)`,
      textColor: 'text-red-500 dark:text-red-400',
      glowColor: 'shadow-red-500/20',
    },
    {
      key: 'g',
      label: 'Màu Xanh Lá',
      short: 'Xanh lá',
      subLabel: 'Ánh sáng xanh lá',
      accentClass: 'accent-emerald-500',
      dotClass: 'bg-emerald-500 shadow-xs shadow-emerald-500/50',
      gradientTrack: (val) =>
        `linear-gradient(to right, #10b981 0%, #10b981 ${val}%, rgba(120, 120, 130, 0.25) ${val}%, rgba(120, 120, 130, 0.25) 100%)`,
      textColor: 'text-emerald-500 dark:text-emerald-400',
      glowColor: 'shadow-emerald-500/20',
    },
    {
      key: 'b',
      label: 'Màu Xanh Dương',
      short: 'Xanh dương',
      subLabel: 'Ánh sáng xanh dương',
      accentClass: 'accent-blue-500',
      dotClass: 'bg-blue-500 shadow-xs shadow-blue-500/50',
      gradientTrack: (val) =>
        `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${val}%, rgba(120, 120, 130, 0.25) ${val}%, rgba(120, 120, 130, 0.25) 100%)`,
      textColor: 'text-blue-500 dark:text-blue-400',
      glowColor: 'shadow-blue-500/20',
    },
    {
      key: 'cw',
      label: 'Màu Trắng',
      short: 'Trắng',
      subLabel: 'Ánh sáng trắng',
      accentClass: 'accent-white',
      dotClass: 'bg-white border border-zinc-400 dark:border-zinc-300 shadow-xs',
      gradientTrack: (val) =>
        `linear-gradient(to right, #ffffff 0%, #ffffff ${val}%, rgba(120, 120, 130, 0.25) ${val}%, rgba(120, 120, 130, 0.25) 100%)`,
      textColor: 'text-zinc-800 dark:text-zinc-100',
      glowColor: 'shadow-white/20',
    },
  ];

  const values = {
    r: Math.round(r),
    g: Math.round(g),
    b: Math.round(b),
    cw: Math.round(cw),
  };

  const valuesRef = useRef({ ...values, all: 0 });
  valuesRef.current = { ...values, all: Math.max(values.r, values.g, values.b, values.cw) };

  // Chọn màu trực tiếp từ dải màu quang phổ (Spectrum Hue Bar)
  const handleHueBarChange = (hue: number) => {
    setHueValue(hue);
    const rgb = hueToRgbPercent(hue);
    if (onSetRgbCw) {
      onSetRgbCw(rgb.r, rgb.g, rgb.b, cw);
    } else {
      onChannelChange('r', rgb.r);
      onChannelChange('g', rgb.g);
      onChannelChange('b', rgb.b);
    }
  };

  // Áp dụng màu từ mã Hex (ví dụ: #CC801A)
  const applyHexColor = (hexStr: string) => {
    const cleanHex = hexStr.startsWith('#') ? hexStr : `#${hexStr}`;
    const rgb = hexToRgbPercent(cleanHex);
    if (onSetRgbCw) {
      onSetRgbCw(rgb.r, rgb.g, rgb.b, cw);
    } else {
      onChannelChange('r', rgb.r);
      onChannelChange('g', rgb.g);
      onChannelChange('b', rgb.b);
    }
    setHexInput(cleanHex.toUpperCase());
  };

  // Sao chép mã màu Hex
  const handleCopyHex = () => {
    navigator.clipboard.writeText(currentHex);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSetAll = (val: number) => {
    if (onSetAllChannels) {
      onSetAllChannels(val);
    } else {
      onChannelChange('r', val);
      onChannelChange('g', val);
      onChannelChange('b', val);
      onChannelChange('cw', val);
    }
  };

  // --- Thanh "Tất cả": tăng/giảm 4 kênh theo cùng tỷ lệ nên giữ nguyên màu ---
  // Số hiển thị là kênh sáng nhất. Tỷ lệ lấy từ mixRef (màu trước khi kéo) chứ
  // không từ giá trị đã làm tròn, để kéo xuống thấp hoặc về 0 rồi kéo lên lại
  // vẫn ra đúng màu cũ.
  const allValue = valuesRef.current.all;
  const mixRef = useRef<ChannelValues>({ r: 100, g: 100, b: 100, cw: 100 });
  const lastScaledRef = useRef<ChannelValues | null>(null);
  const draggingAll = useRef(false);

  // Màu vừa bị đổi ở nơi khác (thanh riêng, remote...) -> lấy làm tỷ lệ mới
  const syncMix = () => {
    const cur = valuesRef.current;
    const last = lastScaledRef.current;
    const same = last && cur.r === last.r && cur.g === last.g && cur.b === last.b && cur.cw === last.cw;
    if (!same && cur.all > 0) mixRef.current = { r: cur.r, g: cur.g, b: cur.b, cw: cur.cw };
  };

  const handleAllChange = (value: number) => {
    const target = Math.max(0, Math.min(100, Math.round(value)));
    if (!draggingAll.current) syncMix();
    const mix = mixRef.current;
    const top = Math.max(mix.r, mix.g, mix.b, mix.cw);
    const scale = (v: number) => Math.round((v * target) / top);
    const next = { r: scale(mix.r), g: scale(mix.g), b: scale(mix.b), cw: scale(mix.cw) };
    lastScaledRef.current = next;
    if (onScaleChannels) onScaleChannels(next);
    else (Object.keys(next) as ChannelKey[]).forEach((k) => onChannelChange(k, next[k]));
  };

  const applyValue = (channel: ChannelKey | 'all', value: number) => {
    if (channel === 'all') handleAllChange(value);
    else onChannelChange(channel, value);
  };

  const handleStep = (channel: ChannelKey | 'all', delta: number) => {
    const current = valuesRef.current[channel];
    const next = Math.max(0, Math.min(100, Math.round(current + delta)));
    applyValue(channel, next);
  };

  // --- Nút -/+ (bản gọn): bấm = 5% (giống remote), GIỮ = chạy liên tục ---
  const STEP = 5;
  // Giữ nút: luôn gọi hàm của lần vẽ mới nhất
  const applyRef = useRef(applyValue);
  applyRef.current = applyValue;
  const holdTimer = useRef<number | null>(null);
  const stopHold = () => {
    if (holdTimer.current !== null) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
  };
  const startHold = (channel: ChannelKey | 'all', delta: number) => {
    stopHold();
    const tick = (delay: number) => {
      const cur = valuesRef.current[channel];
      const next = Math.max(0, Math.min(100, cur + delta));
      if (next === cur) return;
      applyRef.current(channel, next);
      holdTimer.current = window.setTimeout(() => tick(150), delay);
    };
    tick(400); // bước đầu ngay, giữ quá 0.4s thì chạy liên tục
  };
  useEffect(() => stopHold, []);

  const holdProps = (channel: ChannelKey | 'all', delta: number) => ({
    type: 'button' as const,
    onPointerDown: (e: RPointerEvent) => {
      e.preventDefault();
      startHold(channel, delta);
    },
    onPointerUp: stopHold,
    onPointerLeave: stopHold,
    onPointerCancel: stopHold,
    onContextMenu: (e: RMouseEvent) => e.preventDefault(),
    // Bàn phím (Enter/Space) không có pointer -> bước 1 lần
    onClick: (e: RMouseEvent) => {
      if (e.detail === 0) handleStep(channel, delta);
    },
  });

  // Nút Bật/Tắt nguồn & Đặt nhanh
  const quickActions = (
        <div className="flex items-center gap-2 flex-wrap">
          {onTogglePower && (
            <button
              id="channel-power-toggle"
              onClick={onTogglePower}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
                power === 1
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25 ring-2 ring-emerald-400/30'
                  : 'backdrop-blur-md bg-zinc-200/90 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-300 dark:border-white/[0.1]'
              }`}
              title={power === 1 ? 'Đèn đang BẬT - Nhấn để TẮT nguồn' : 'Đèn đang TẮT - Nhấn để BẬT nguồn'}
            >
              <Power className={`w-3.5 h-3.5 ${power === 1 ? 'text-white' : 'text-zinc-500'}`} />
              <span>{power === 1 ? 'BẬT NGUỒN' : 'TẮT NGUỒN'}</span>
            </button>
          )}

          <button
            id="channels-default-90"
            onClick={() => handleSetAll(90)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-xs shadow-cyan-500/25 hover:from-cyan-400 hover:to-blue-400 transition-all cursor-pointer active:scale-95"
            title="Đặt tất cả màu về mặc định 90%"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Mặc Định 90%</span>
          </button>

          <button
            id="channels-all-zero"
            onClick={() => handleSetAll(0)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-medium backdrop-blur-md bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.08] transition-all cursor-pointer active:scale-95"
          >
            0%
          </button>
          <button
            id="channels-all-full"
            onClick={() => handleSetAll(100)}
            className="px-2.5 py-1.5 rounded-xl text-xs font-medium backdrop-blur-md bg-zinc-100/90 hover:bg-zinc-200/90 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.08] transition-all cursor-pointer active:scale-95"
          >
            100%
          </button>
        </div>
  );

  // ===================== BẢN GỌN (nhúng dưới mô phỏng đèn) =====================
  if (embedded) {
    const stepBtn =
      'w-7 h-7 shrink-0 rounded-lg flex items-center justify-center text-base font-bold leading-none select-none touch-manipulation ' +
      'bg-white/90 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-200 border border-zinc-200/80 dark:border-white/[0.08] ' +
      'active:scale-90 transition-all cursor-pointer disabled:opacity-30';
    const quickBtn =
      'flex items-center justify-center gap-1 px-2 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer active:scale-95';
    return (
      <div className="space-y-2">
        {/* Mã màu + dải màu + sao chép: 1 dòng */}
        <div className="flex items-center gap-2 p-2 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-white/[0.07]">
          <div
            className="relative shrink-0 flex items-center gap-1.5 px-2 py-1 rounded-lg border border-zinc-300/80 dark:border-white/[0.1] bg-white/90 dark:bg-zinc-900/90 cursor-pointer"
            title="Bấm để mở bảng chọn màu tự do"
          >
            <span
              className="w-3.5 h-3.5 rounded-full border border-black/20 dark:border-white/30 shrink-0"
              style={{ backgroundColor: currentHex }}
            />
            <span className="font-mono text-[11px] font-bold text-zinc-900 dark:text-zinc-100">{currentHex}</span>
            <input
              id="native-color-picker-input"
              type="color"
              value={currentHex.length === 7 ? currentHex : '#CC801A'}
              onChange={(e) => applyHexColor(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              title="Chọn màu tự do"
            />
          </div>
          <input
            id="hue-spectrum-bar"
            type="range"
            min="0"
            max="360"
            step="1"
            value={hueValue}
            onChange={(e) => handleHueBarChange(parseInt(e.target.value, 10))}
            className="flex-1 min-w-0 h-5 rounded-lg appearance-none cursor-pointer border border-zinc-300/80 dark:border-white/20 focus:outline-hidden"
            style={{
              background:
                'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
            title="Chạm hoặc kéo để đổi màu"
          />
          <button
            id="copy-hex-btn"
            onClick={handleCopyHex}
            className="w-7 h-7 shrink-0 rounded-lg flex items-center justify-center bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer active:scale-90"
            title="Sao chép mã màu"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-zinc-500" />}
          </button>
        </div>

        {/* Tất cả các màu: 1 thanh chỉnh cả 4 kênh */}
        <div className="flex items-center gap-1.5 px-2 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30">
          <span className="flex items-center gap-1.5 w-[70px] shrink-0">
            <SlidersHorizontal className="w-3 h-3 shrink-0 text-cyan-600 dark:text-cyan-400" />
            <span className="text-[11px] font-bold truncate text-cyan-700 dark:text-cyan-300">Tất cả</span>
          </span>
          <button {...holdProps('all', -STEP)} id="ch-all-minus" disabled={allValue <= 0} className={stepBtn} title="Giảm tất cả các màu (giữ để giảm liên tục)">
            −
          </button>
          <input
            id="slider-ch-all"
            type="range"
            min="0"
            max="100"
            step="1"
            value={allValue}
            aria-label="Độ sáng tất cả các màu"
            onPointerDown={() => {
              // Chốt màu hiện tại rồi giữ nguyên tỷ lệ suốt lần kéo này
              syncMix();
              draggingAll.current = true;
            }}
            onPointerUp={() => (draggingAll.current = false)}
            onPointerCancel={() => (draggingAll.current = false)}
            onBlur={() => (draggingAll.current = false)}
            onChange={(e) => handleAllChange(parseInt(e.target.value, 10))}
            className="flex-1 min-w-0 h-2.5 rounded-lg appearance-none cursor-pointer accent-cyan-500 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-cyan-500 border border-zinc-300/80 dark:border-white/20"
            style={{
              background: `linear-gradient(to right, #06b6d4 0%, #06b6d4 ${allValue}%, rgba(120, 120, 130, 0.25) ${allValue}%, rgba(120, 120, 130, 0.25) 100%)`,
            }}
          />
          <button {...holdProps('all', STEP)} id="ch-all-plus" disabled={allValue >= 100} className={stepBtn} title="Tăng tất cả các màu (giữ để tăng liên tục)">
            +
          </button>
          <span className="w-10 shrink-0 text-right pr-1 text-[11px] font-mono font-bold text-zinc-900 dark:text-zinc-100">
            {allValue}%
          </span>
        </div>

        {/* 4 kênh: mỗi kênh 1 dòng */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          {channels.map((ch) => {
            const val = values[ch.key];
            return (
              <div
                key={ch.key}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-white/[0.07]"
              >
                <span className="flex items-center gap-1.5 w-[70px] shrink-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${ch.dotClass}`} />
                  <span className={`text-[11px] font-bold truncate ${ch.textColor}`}>{ch.short}</span>
                </span>
                <button {...holdProps(ch.key, -STEP)} id={`ch-${ch.key}-minus`} disabled={val <= 0} className={stepBtn} title={`Giảm ${ch.label} (giữ để giảm liên tục)`}>
                  −
                </button>
                <input
                  id={`slider-ch-${ch.key}`}
                  type="range"
                  min="0"
                  max="100"
                  step="1"
                  value={val}
                  onChange={(e) => onChannelChange(ch.key, Math.round(parseInt(e.target.value, 10)))}
                  className={`flex-1 min-w-0 h-2 rounded-lg appearance-none cursor-pointer ${ch.accentClass} focus:outline-hidden border border-zinc-300/80 dark:border-white/20`}
                  style={{ background: ch.gradientTrack(val) }}
                />
                <button {...holdProps(ch.key, STEP)} id={`ch-${ch.key}-plus`} disabled={val >= 100} className={stepBtn} title={`Tăng ${ch.label} (giữ để tăng liên tục)`}>
                  +
                </button>
                <input
                  id={`input-ch-${ch.key}`}
                  type="number"
                  inputMode="numeric"
                  min="0"
                  max="100"
                  step="1"
                  value={val}
                  onChange={(e) => {
                    const num = parseInt(e.target.value, 10);
                    if (!isNaN(num)) onChannelChange(ch.key, Math.max(0, Math.min(100, Math.round(num))));
                  }}
                  className="w-10 shrink-0 text-right px-1 py-0.5 text-[11px] font-mono font-bold rounded-md bg-white/90 dark:bg-zinc-900/80 text-zinc-900 dark:text-zinc-100 border border-zinc-300/80 dark:border-white/[0.1] focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                  title={`${ch.label} (%)`}
                />
              </div>
            );
          })}
        </div>

        {/* Nút nhanh: 1 dòng */}
        <div className="flex items-center gap-1.5">
          {onTogglePower && (
            <button
              id="channel-power-toggle"
              onClick={onTogglePower}
              className={`${quickBtn} flex-1 ${
                power === 1
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-zinc-200/90 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-400 border border-zinc-300 dark:border-white/[0.1]'
              }`}
              title={power === 1 ? 'Đèn đang BẬT - Nhấn để TẮT' : 'Đèn đang TẮT - Nhấn để BẬT'}
            >
              <Power className="w-3.5 h-3.5" />
              {power === 1 ? 'Bật nguồn' : 'Tắt nguồn'}
            </button>
          )}
          <button
            id="channels-default-90"
            onClick={() => handleSetAll(90)}
            className={`${quickBtn} flex-1 bg-gradient-to-r from-cyan-500 to-blue-500 text-white`}
            title="Trắng 90% (độ sáng 100%)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Mặc định 90%
          </button>
          <button
            id="channels-all-zero"
            onClick={() => handleSetAll(0)}
            className={`${quickBtn} bg-zinc-100/90 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.08]`}
          >
            0%
          </button>
          <button
            id="channels-all-full"
            onClick={() => handleSetAll(100)}
            className={`${quickBtn} bg-zinc-100/90 dark:bg-white/[0.06] text-zinc-600 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.08]`}
          >
            100%
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={
        embedded
          ? 'space-y-3'
          : 'backdrop-blur-xl bg-white/70 dark:bg-zinc-900/60 rounded-3xl p-5 sm:p-6 border border-zinc-200/80 dark:border-white/[0.08] shadow-lg shadow-zinc-900/5 dark:shadow-2xl dark:shadow-black/40 transition-all space-y-5'
      }
    >
      {/* TIÊU ĐỀ & CÁC NÚT TÁC VỤ NHANH */}
      {!embedded && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
            <Palette className="w-4 h-4 text-cyan-500" />
            Điều Chỉnh Màu Sắc Đèn
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Chọn trực tiếp trên dải màu hoặc tinh chỉnh từng kênh theo ý muốn
          </p>
        </div>

        {quickActions}
      </div>
      )}

      {/* KHU VỰC CHỌN MÀU TRỰC TIẾP: DẢI MÀU QUANG PHỔ & MÃ MÀU HEX */}
      <div className={`${embedded ? 'p-3' : 'p-4 sm:p-5'} rounded-2xl backdrop-blur-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-white/[0.07] space-y-3 shadow-xs`}>
        {/* HÀNG HIỂN THỊ MÃ MÀU HEX & NÚT SAO CHÉP */}
        <div className="flex items-center justify-between gap-3">
          {/* Nút xem trước màu & mở bảng màu hệ thống */}
          <div
            className="relative flex items-center gap-2 px-3 py-1.5 rounded-xl border border-zinc-300/80 dark:border-white/[0.1] bg-white/90 dark:bg-zinc-900/90 shadow-2xs hover:border-cyan-500 transition-all cursor-pointer group"
            title="Bấm để mở bảng chọn màu tự do"
          >
            <span
              className="w-4 h-4 rounded-full border border-black/20 dark:border-white/30 shadow-xs shrink-0 transition-transform group-hover:scale-110"
              style={{ backgroundColor: currentHex }}
            />
            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-zinc-100 tracking-wider">
              {currentHex}
            </span>
            <input
              id="native-color-picker-input"
              type="color"
              value={currentHex.length === 7 ? currentHex : '#CC801A'}
              onChange={(e) => applyHexColor(e.target.value)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              title="Chọn màu tự do"
            />
          </div>

          {/* Nút sao chép mã màu Hex */}
          <button
            id="copy-hex-btn"
            onClick={handleCopyHex}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium backdrop-blur-md bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.08] transition-all cursor-pointer active:scale-95"
            title="Sao chép mã màu Hex"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[11px] font-semibold text-emerald-500">Đã chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-[11px]">Sao chép</span>
              </>
            )}
          </button>
        </div>

        {/* THANH DẢI MÀU QUANG PHỔ (CẦU VỒNG 360 ĐỘ) */}
        <div className="relative flex items-center pt-1">
          <input
            id="hue-spectrum-bar"
            type="range"
            min="0"
            max="360"
            step="1"
            value={hueValue}
            onChange={(e) => handleHueBarChange(parseInt(e.target.value, 10))}
            className="w-full h-6 rounded-xl appearance-none cursor-pointer border border-zinc-300/80 dark:border-white/20 shadow-inner focus:outline-hidden"
            style={{
              background:
                'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
            }}
            title="Chạm hoặc kéo trực tiếp để đổi màu"
          />
        </div>
      </div>

      {/* THANH ĐIỀU CHỈNH 4 KÊNH MÀU CHI TIẾT (ĐỎ, XANH LÁ, XANH DƯƠNG, TRẮNG) */}
      <div className="space-y-3">
        {!embedded && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowAdvancedSliders(!showAdvancedSliders)}
            className="flex items-center gap-2 text-xs font-bold text-zinc-700 dark:text-zinc-300 hover:text-cyan-500 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-500" />
            <span>Điều Chỉnh Màu Sắc</span>
            {showAdvancedSliders ? (
              <ChevronUp className="w-3.5 h-3.5 text-zinc-400" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            )}
          </button>
        </div>
        )}

        {(embedded || showAdvancedSliders) && (
          <div className={`grid grid-cols-1 md:grid-cols-2 ${embedded ? 'gap-2.5' : 'gap-4 sm:gap-5 pt-1'}`}>
            {channels.map((ch) => {
              const val = values[ch.key];
              return (
                <div
                  key={ch.key}
                  className={`${embedded ? 'p-3 space-y-2' : 'p-4 space-y-3'} rounded-2xl backdrop-blur-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-white/[0.07] shadow-xs hover:border-zinc-300 dark:hover:border-white/[0.14] transition-all`}
                >
                  {/* Tiêu đề kênh */}
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${ch.dotClass}`} />
                        <span className={`text-xs font-bold ${ch.textColor}`}>
                          {ch.label}
                        </span>
                      </div>
                    </div>

                    {/* Nhập số nguyên trực tiếp */}
                    <div className="flex items-center gap-1">
                      <input
                        id={`input-ch-${ch.key}`}
                        type="number"
                        min="0"
                        max="100"
                        step="1"
                        value={val}
                        onChange={(e) => {
                          const num = parseInt(e.target.value, 10);
                          if (!isNaN(num)) {
                            onChannelChange(ch.key, Math.max(0, Math.min(100, Math.round(num))));
                          }
                        }}
                        className="w-16 text-right px-2 py-0.5 text-xs font-mono font-bold rounded-lg backdrop-blur-md bg-white/90 dark:bg-zinc-900/80 text-zinc-900 dark:text-zinc-100 border border-zinc-300/80 dark:border-white/[0.1] focus:outline-hidden focus:ring-1 focus:ring-cyan-500"
                      />
                      <span className="text-xs font-mono font-bold text-zinc-500">%</span>
                    </div>
                  </div>

                  {/* Thanh trượt */}
                  <div className="relative flex items-center">
                    <input
                      id={`slider-ch-${ch.key}`}
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={val}
                      onChange={(e) => onChannelChange(ch.key, Math.round(parseInt(e.target.value, 10)))}
                      className={`w-full h-2.5 rounded-lg appearance-none cursor-pointer ${ch.accentClass} focus:outline-hidden border border-zinc-300/80 dark:border-white/20`}
                      style={{
                        background: ch.gradientTrack(val),
                      }}
                    />
                  </div>

                  {/* Nút tăng giảm nhanh */}
                  <div className="flex items-center justify-between pt-0.5 text-[11px] font-mono">
                    <div className="flex items-center gap-1">
                      <button
                        id={`ch-${ch.key}-min`}
                        onClick={() => onChannelChange(ch.key, 0)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-500 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        0%
                      </button>
                      <button
                        id={`ch-${ch.key}-minus-5`}
                        onClick={() => handleStep(ch.key, -5)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        -5%
                      </button>
                      <button
                        id={`ch-${ch.key}-minus-1`}
                        onClick={() => handleStep(ch.key, -1)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        -1%
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        id={`ch-${ch.key}-plus-1`}
                        onClick={() => handleStep(ch.key, 1)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        +1%
                      </button>
                      <button
                        id={`ch-${ch.key}-plus-5`}
                        onClick={() => handleStep(ch.key, 5)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        +5%
                      </button>
                      <button
                        id={`ch-${ch.key}-max`}
                        onClick={() => onChannelChange(ch.key, 100)}
                        className="px-2 py-0.5 rounded-lg backdrop-blur-md bg-white/80 hover:bg-zinc-100 dark:bg-white/[0.05] dark:hover:bg-white/[0.1] text-zinc-500 dark:text-zinc-400 border border-zinc-200/80 dark:border-white/[0.06] cursor-pointer transition-all active:scale-95"
                      >
                        100%
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Nhúng: hàng nút nhanh nằm dưới 4 kênh */}
      {embedded && quickActions}
    </div>
  );
}
