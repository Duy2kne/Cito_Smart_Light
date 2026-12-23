import { Power, Sparkles, Zap, Thermometer, Wind, Minus, Plus } from 'lucide-react';
import { getFixtureColorCSS } from '../utils/colorUtils';

interface FixtureVisualizerProps {
  power: number;
  r: number;
  g: number;
  b: number;
  cw: number;
  bri: number;
  tempC?: number;
  fanDuty?: number;
  onTogglePower?: () => void;
  /** Nút -/+ từng kênh ngay dưới mô phỏng đèn */
  onChannelChange?: (channel: 'r' | 'g' | 'b' | 'cw', value: number) => void;
}

// Vân nhôm phay CNC nhìn ngang: sáng ở giữa-trái, tối dần hai mép (hình trụ)
const METAL_SIDE =
  'linear-gradient(90deg, #5f5f66 0%, #a1a1aa 10%, #e4e4e7 24%, #fafafa 32%, #c4c4c9 48%, #8f8f97 66%, #d4d4d8 82%, #6b6b72 100%)';
// Nút -/+ dưới mô phỏng đèn: mỗi lần bấm 5% (giống nút Tăng/Giảm trên remote)
const STEP = 5;
const STEP_CHANNELS = [
  { key: 'r' as const, short: 'Đỏ', label: 'kênh Đỏ', dot: '#ff3b30' },
  { key: 'g' as const, short: 'Xanh lá', label: 'kênh Xanh lá', dot: '#34c759' },
  { key: 'b' as const, short: 'Xanh dương', label: 'kênh Xanh dương', dot: '#007aff' },
  { key: 'cw' as const, short: 'Trắng', label: 'kênh Trắng', dot: '#e4e4e7' },
];
// Đổ bóng trên/dưới cho cảm giác khối
const METAL_SHADE =
  'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0) 35%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.35) 100%)';

export function FixtureVisualizer({
  power,
  r,
  g,
  b,
  cw,
  bri,
  tempC,
  fanDuty,
  onTogglePower,
  onChannelChange,
}: FixtureVisualizerProps) {
  const isLampOn = power === 1 && bri > 0;
  const { cssColor, cssGlow, hex, intensityPercent } = getFixtureColorCSS(r, g, b, cw, bri, power);
  const lightOpacity = Math.max(0.3, (bri / 100) * 0.8);
  const values = { r, g, b, cw };
  const stepChannel = (key: 'r' | 'g' | 'b' | 'cw', delta: number) => {
    onChannelChange?.(key, Math.max(0, Math.min(100, Math.round(values[key] + delta))));
  };

  return (
    <div className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/60 rounded-3xl p-4 sm:p-5 border border-zinc-200/80 dark:border-white/[0.08] shadow-lg shadow-zinc-900/5 dark:shadow-2xl dark:shadow-black/40 transition-all overflow-hidden relative">
      {/* TIÊU ĐỀ & CHẾ ĐỘ HIỂN THỊ */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-xl bg-amber-500/10 text-amber-500">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
              <span>Màu Ánh Sáng Đèn</span>
              {isLampOn && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {hex}
                </span>
              )}
            </h2>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
              Mô phỏng đèn treo nhôm CNC thực tế
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {/* Nút bật/tắt nhanh */}
          {onTogglePower && (
            <button
              id="visualizer-power-btn"
              onClick={onTogglePower}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-95 ${
                isLampOn
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20 ring-2 ring-emerald-400/30'
                  : 'backdrop-blur-md bg-zinc-200/90 dark:bg-white/[0.08] text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 border border-zinc-300 dark:border-white/[0.1]'
              }`}
              title={isLampOn ? 'Nhấn để tắt đèn' : 'Nhấn để bật đèn'}
            >
              <Power className={`w-3.5 h-3.5 ${isLampOn ? 'text-white' : 'text-zinc-500'}`} />
              <span className="hidden xs:inline">{isLampOn ? 'ĐÈN BẬT' : 'ĐÈN TẮT'}</span>
            </button>
          )}
        </div>
      </div>

      {/* THÔNG TIN ĐÈN (đặt trên mô phỏng) */}
      <div className="mb-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {/* Màu tổng hợp */}
        <div className="p-2.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/40 flex items-center gap-2.5">
          <div
            className="w-5 h-5 rounded-lg border border-zinc-300 dark:border-white/20 shadow-xs flex-shrink-0"
            style={{ backgroundColor: cssColor }}
          />
          <div className="min-w-0">
            <span className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
              Mã Màu
            </span>
            <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200 truncate block">
              {hex}
            </span>
          </div>
        </div>

        {/* Tỷ lệ 4 kênh R-G-B-W */}
        <div className="p-2.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/40">
          <span className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
            Kênh R • G • B • W
          </span>
          <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-[11px]">
            {r} • {g} • {b} • {cw}
          </span>
        </div>

        {/* Cường độ sáng */}
        <div className="p-2.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/40 flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-500 flex-shrink-0" />
          <div className="min-w-0">
            <span className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
              Độ Sáng / Quang
            </span>
            <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200">
              {bri}% <span className="text-[10px] text-zinc-400">({intensityPercent}%)</span>
            </span>
          </div>
        </div>

        {/* Nhiệt độ & Quạt tản nhiệt */}
        <div className="p-2.5 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/40 flex items-center gap-2">
          <div className="flex items-center gap-1 text-zinc-400 flex-shrink-0">
            <Thermometer className="w-3.5 h-3.5 text-rose-500" />
            <Wind className="w-3.5 h-3.5 text-sky-400" />
          </div>
          <div className="min-w-0">
            <span className="block text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
              Vỏ Nhôm CNC
            </span>
            <span className="font-mono font-bold text-zinc-800 dark:text-zinc-200 text-[11px]">
              {tempC !== undefined && tempC > 0 ? `${tempC}°C` : '--°C'}
              {fanDuty !== undefined ? ` • ${fanDuty}%` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* KHUNG MÔ PHỎNG ĐÈN TREO */}
      <div className="relative rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-800/80 shadow-inner flex flex-col items-center min-h-[210px] select-none">
        {/* Nền đêm */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_var(--tw-gradient-stops))] from-zinc-900/70 via-zinc-950 to-black pointer-events-none" />

        {/* Quầng sáng tỏa quanh đèn */}
        {isLampOn && (
          <div
            className="absolute left-1/2 top-[60px] -translate-x-1/2 w-52 h-32 rounded-full blur-3xl pointer-events-none transition-all duration-500"
            style={{ backgroundColor: cssColor, opacity: lightOpacity * 0.45 }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center w-full">
          {/* 1 DÂY CÁP TREO THẲNG */}
          <div
            className="w-[1.5px] h-12"
            style={{ background: 'linear-gradient(180deg, #3f3f46 0%, #d4d4d8 100%)' }}
          />

          {/* KHÓA DÂY */}
          <div
            className="w-2 h-2.5 rounded-[2px] border border-zinc-500/60"
            style={{ background: METAL_SIDE, boxShadow: '0 1px 3px rgba(0,0,0,0.7)' }}
          />
          {/* TRỤ TREO */}
          <div
            className="w-1.5 h-3 rounded-t-sm"
            style={{ background: `${METAL_SHADE}, ${METAL_SIDE}` }}
          />

          {/* NẮP NHÔM TRÊN */}
          <div
            className="w-[92px] h-2 rounded-t-[3px] rounded-b-[2px] border border-zinc-400/30"
            style={{
              background: `${METAL_SHADE}, ${METAL_SIDE}`,
              boxShadow: '0 2px 4px rgba(0,0,0,0.6)',
            }}
          />

          {/* VÒNG TẢN NHIỆT (LÁ NHÔM ĐEN) - bằng nắp trên, nhỏ hơn vành dưới */}
          <div
            className="relative w-[92px] h-3 overflow-hidden"
            style={{
              background:
                'repeating-linear-gradient(90deg, #09090b 0px, #09090b 3px, #3f3f46 3px, #3f3f46 4px)',
            }}
          >
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.75) 100%), linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.5) 100%)',
              }}
            />
          </div>

          {/* VÀNH NHÔM DƯỚI (to hơn) + LOGO CITO */}
          <div
            className="relative w-[108px] h-5 rounded-[3px] border border-zinc-400/30 flex items-center"
            style={{
              background: `${METAL_SHADE}, ${METAL_SIDE}`,
              boxShadow: isLampOn
                ? `0 8px 16px -6px ${cssColor}, 0 3px 8px rgba(0,0,0,0.7)`
                : '0 4px 10px rgba(0,0,0,0.7)',
            }}
          >
            {/* Đường vát mép giữa vành */}
            <div className="absolute left-0 right-0 top-[45%] h-px bg-black/20" />
            <span
              className="absolute left-[30%] top-1/2 -translate-y-1/2 px-0.5 text-[5px] leading-[7px] font-bold tracking-[0.15em] text-zinc-600 border border-zinc-500/60 rounded-[2px]"
              style={{ textShadow: '0 1px 0 rgba(255,255,255,0.6)' }}
            >
              CITO
            </span>
          </div>

          {/* MẶT KÍNH PHÁT SÁNG Ở ĐÁY ĐÈN */}
          <div
            className="-mt-[2px] w-[100px] h-1 rounded-[50%] transition-all duration-300"
            style={{
              backgroundColor: isLampOn ? cssColor : '#1e1f26',
              boxShadow: isLampOn ? cssGlow : 'inset 0 0 4px rgba(0,0,0,0.8)',
            }}
          />

          {/* CHÙM SÁNG CHIẾU XUỐNG */}
          <div className="relative w-full h-28 pointer-events-none">
            {isLampOn ? (
              <>
                <div
                  className="absolute inset-x-0 top-0 h-full blur-md transition-all duration-300"
                  style={{
                    clipPath: 'polygon(calc(50% - 50px) 0%, calc(50% + 50px) 0%, 90% 100%, 10% 100%)',
                    background: `linear-gradient(to bottom, ${cssColor}, transparent 95%)`,
                    opacity: lightOpacity * 0.7,
                  }}
                />
                {/* Vũng sáng trên mặt nước / mặt bàn */}
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 w-4/5 h-3 rounded-[50%] blur-md transition-all duration-300"
                  style={{ backgroundColor: cssColor, opacity: lightOpacity * 0.7 }}
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500">
                Đèn đang tắt
              </div>
            )}
          </div>
        </div>
      </div>

      {/* NÚT TĂNG / GIẢM 4 KÊNH (mỗi lần 5%) */}
      {onChannelChange && (
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {STEP_CHANNELS.map((ch) => {
            const val = values[ch.key];
            return (
              <div
                key={ch.key}
                className="p-2 rounded-xl bg-zinc-100/80 dark:bg-zinc-800/50 border border-zinc-200/60 dark:border-zinc-700/40 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => stepChannel(ch.key, -STEP)}
                  disabled={val <= 0}
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 active:scale-90 transition-all cursor-pointer disabled:opacity-30"
                  title={`Giảm ${ch.label} ${STEP}%`}
                >
                  <Minus className="w-4 h-4" />
                </button>
                <div className="flex flex-col items-center min-w-0">
                  <span className="flex items-center gap-1 text-[10px] font-semibold whitespace-nowrap text-zinc-500">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ch.dot }} />
                    {ch.short}
                  </span>
                  <span className="font-mono font-bold text-sm text-zinc-800 dark:text-zinc-100">{val}%</span>
                </div>
                <button
                  type="button"
                  onClick={() => stepChannel(ch.key, STEP)}
                  disabled={val >= 100}
                  className="w-9 h-9 rounded-lg flex items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/[0.08] text-zinc-700 dark:text-zinc-200 active:scale-90 transition-all cursor-pointer disabled:opacity-30"
                  title={`Tăng ${ch.label} ${STEP}%`}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
