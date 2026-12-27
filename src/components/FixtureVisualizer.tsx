import type { ReactNode } from 'react';
import { Power, Sparkles, Zap, Thermometer, Wind } from 'lucide-react';
import { getFixtureColorCSS, getLampLight } from '../utils/colorUtils';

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
  /** Phần chỉnh màu (ChannelSliders embedded) đặt ngay dưới mô phỏng đèn */
  children?: ReactNode;
}

// -------------------------------------------------------------------------
// ĐÈN TREO INOX - vẽ SVG theo ảnh sản phẩm: nắp tròn inox xước tròn, trụ treo
// inox + cáp bện, vòng lá tản nhiệt đen lọt bên trong vành inox dưới (to hơn).
// Tâm x = 100. Hình trụ = dải giữa 2 cung elip phía trước + mặt elip phía trên.
// -------------------------------------------------------------------------
const CX = 100;
// Mặt bên hình trụ: từ cung dưới của elip trên tới cung dưới của elip dưới
const cylSide = (rx: number, ry: number, yTop: number, yBot: number) =>
  `M${CX - rx},${yTop} L${CX - rx},${yBot} A${rx},${ry} 0 0 0 ${CX + rx},${yBot} ` +
  `L${CX + rx},${yTop} A${rx},${ry} 0 0 1 ${CX - rx},${yTop} Z`;

// Kích thước (đơn vị viewBox)
const TOP = { rx: 58, ry: 13, y: 70, h: 13 };      // nắp trên
const FIN = { rx: 57, ry: 13, y: 83, h: 30 };      // vòng lá tản nhiệt đen
const RING = { rx: 74, ry: 17, y: 104, h: 26 };    // vành inox dưới
const RING_IN = { rx: 67, ry: 14.5 };              // miệng trong của vành dưới

// SVG rộng 150px cho viewBox 200 -> tỉ lệ 0.75
const LAMP_SCALE = 150 / 200;
// Tâm elip đáy vành dưới (px) và nửa bề rộng vành dưới (px)
const LAMP_BOTTOM_PX = Math.round((RING.y + RING.h) * LAMP_SCALE);
const LAMP_HALF_W_PX = Math.round(RING.rx * LAMP_SCALE);
// Điểm thấp nhất của cung đáy vành (px)
const LAMP_RIM_LOW_PX = Math.round((RING.y + RING.h + RING.ry) * LAMP_SCALE);
// Ánh sáng làm mờ BEAM_BLUR_PX -> lùi mép vào bằng chừng đó để vệt sáng
// không loe ra ngoài đường kính vành đèn
const BEAM_BLUR_PX = 4;
const BEAM_TOP_HALF_PX = LAMP_HALF_W_PX - BEAM_BLUR_PX - 1;
// Khoảng trống dưới thân đèn cho chùm sáng (px)
const BEAM_SPACE_PX = 96;
// Góc loe mỗi bên cố định, tính bằng px nên chùm sáng KHÔNG rộng ra theo bề
// ngang màn hình (trước đây loe gần hết khung, trông sáng hơn đèn thật)
const BEAM_SPREAD_DEG = 40;
const BEAM_HEIGHT_PX = Math.round(152 * LAMP_SCALE) - LAMP_BOTTOM_PX + BEAM_SPACE_PX;
const BEAM_BOTTOM_HALF_PX = Math.round(
  BEAM_TOP_HALF_PX + BEAM_HEIGHT_PX * Math.tan((BEAM_SPREAD_DEG * Math.PI) / 180)
);

function StainlessLamp({ lit, color, glow }: { lit: boolean; color: string; glow: number }) {
  const ringBot = RING.y + RING.h;
  return (
    <svg
      viewBox="0 0 200 152"
      className="block w-[150px] h-auto"
      /* Bóng đổ tối chỉ khi tắt - lúc bật nó sẽ phủ lên vệt sáng dưới đáy đèn */
      style={{ filter: lit ? 'none' : 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))' }}
      aria-label="Mô phỏng đèn treo inox"
    >
      <defs>
        {/* Inox xước - mặt bên hình trụ (sáng lệch trái, tối hai mép) */}
        <linearGradient id="ss-side" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#5d5d63" />
          <stop offset="0.1" stopColor="#9b9ba1" />
          <stop offset="0.28" stopColor="#e9e9ec" />
          <stop offset="0.4" stopColor="#d0d0d4" />
          <stop offset="0.6" stopColor="#9a9aa0" />
          <stop offset="0.8" stopColor="#cfcfd3" />
          <stop offset="1" stopColor="#66666c" />
        </linearGradient>
        {/* Mặt trên nắp: vệt sáng chéo kiểu xước tròn */}
        <linearGradient id="ss-top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a9a9ae" />
          <stop offset="0.3" stopColor="#f3f3f5" />
          <stop offset="0.5" stopColor="#a2a2a8" />
          <stop offset="0.72" stopColor="#e6e6e9" />
          <stop offset="1" stopColor="#8e8e94" />
        </linearGradient>
        <radialGradient id="ss-top-shine" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        {/* Mép vành dưới nhìn từ trên */}
        <linearGradient id="ss-rim" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#8a8a90" />
          <stop offset="0.35" stopColor="#f1f1f3" />
          <stop offset="0.7" stopColor="#b3b3b8" />
          <stop offset="1" stopColor="#7c7c82" />
        </linearGradient>
        {/* Lá tản nhiệt */}
        <pattern id="ss-fins" width="4.6" height="10" patternUnits="userSpaceOnUse">
          <rect width="4.6" height="10" fill="#0c0c0e" />
          <rect x="0" width="1.5" height="10" fill="#3b3b42" />
        </pattern>
        <linearGradient id="ss-fin-shade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.8" />
          <stop offset="0.3" stopColor="#000" stopOpacity="0" />
          <stop offset="0.7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="ss-cable" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#6b6b72" />
          <stop offset="0.5" stopColor="#d9d9dd" />
          <stop offset="1" stopColor="#6b6b72" />
        </linearGradient>
      </defs>

      {/* Cáp bện */}
      <rect x={CX - 1.2} y="0" width="2.4" height="44" fill="url(#ss-cable)" />
      <line x1={CX} y1="0" x2={CX} y2="44" stroke="#4a4a50" strokeWidth="2.4" strokeDasharray="0.8 1.6" opacity="0.6" />

      {/* --- VÀNH DƯỚI: mặt trên (mép inox + miệng tối bên trong) --- */}
      <ellipse cx={CX} cy={RING.y} rx={RING.rx} ry={RING.ry} fill="url(#ss-rim)" />
      <ellipse cx={CX} cy={RING.y + 0.8} rx={RING_IN.rx} ry={RING_IN.ry} fill="#09090b" />

      {/* --- VÒNG LÁ TẢN NHIỆT ĐEN (lọt vào trong vành dưới) --- */}
      <path d={cylSide(FIN.rx, FIN.ry, FIN.y, FIN.y + FIN.h)} fill="url(#ss-fins)" />
      <path d={cylSide(FIN.rx, FIN.ry, FIN.y, FIN.y + FIN.h)} fill="url(#ss-fin-shade)" />

      {/* Nửa trước mép vành dưới che chân lá tản nhiệt */}
      <path
        d={`M${CX - RING.rx},${RING.y} A${RING.rx},${RING.ry} 0 0 0 ${CX + RING.rx},${RING.y} ` +
           `L${CX + RING_IN.rx},${RING.y + 0.8} A${RING_IN.rx},${RING_IN.ry} 0 0 1 ${CX - RING_IN.rx},${RING.y + 0.8} Z`}
        fill="url(#ss-rim)"
      />
      {/* Mặt bên vành dưới */}
      <path d={cylSide(RING.rx, RING.ry, RING.y, ringBot)} fill="url(#ss-side)" />
      {/* Ánh màu đèn hắt lên mép đáy vành */}
      {lit && (
        <path
          d={`M${CX - RING.rx},${ringBot - 3} A${RING.rx},${RING.ry} 0 0 0 ${CX + RING.rx},${ringBot - 3}`}
          fill="none" stroke={color} strokeWidth="3" opacity={0.45 * glow}
        />
      )}

      {/* --- NẮP TRÊN --- */}
      <path d={cylSide(TOP.rx, TOP.ry, TOP.y, TOP.y + TOP.h)} fill="url(#ss-side)" />
      <ellipse cx={CX} cy={TOP.y} rx={TOP.rx} ry={TOP.ry} fill="url(#ss-top)" />
      <ellipse cx={CX} cy={TOP.y} rx={TOP.rx * 0.75} ry={TOP.ry * 0.75} fill="url(#ss-top-shine)" />

      {/* Trụ treo inox (vẽ sau nắp để nằm đè lên mặt nắp) */}
      <path d={cylSide(6.5, 1.8, 40, TOP.y)} fill="url(#ss-side)" />
      <ellipse cx={CX} cy="40" rx="6.5" ry="1.8" fill="#e4e4e7" />
      <ellipse cx={CX} cy={TOP.y} rx="6.5" ry="1.8" fill="#000" opacity="0.18" />
    </svg>
  );
}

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
  children,
}: FixtureVisualizerProps) {
  const isLampOn = power === 1 && bri > 0;
  const { cssColor, hex, intensityPercent } = getFixtureColorCSS(r, g, b, cw, bri, power);
  // Màu ánh sáng và độ đậm tách riêng: độ đậm đi theo đúng % sáng đang cài
  const { color: lightColor, level } = getLampLight(r, g, b, cw, bri, power);
  const isLit = level > 0;
  const lightOpacity = isLit ? 0.06 + 0.74 * (level / 100) : 0;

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
              Mô phỏng đèn treo inox thực tế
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

      {/* KHUNG MÔ PHỎNG ĐÈN TREO */}
      <div className="relative rounded-2xl bg-zinc-950 overflow-hidden border border-zinc-800/80 shadow-inner flex flex-col items-center min-h-[200px] select-none">
        {/* Nền đêm */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,_var(--tw-gradient-stops))] from-zinc-900/70 via-zinc-950 to-black pointer-events-none" />

        {/* Quầng sáng dịu phía DƯỚI đèn (không phủ quanh thân đèn) */}
        {isLit && (
          <div
            className="absolute left-1/2 -translate-x-1/2 w-40 h-24 rounded-full pointer-events-none transition-all duration-500"
            style={{
              top: `${LAMP_RIM_LOW_PX + 28}px`,
              backgroundColor: lightColor,
              opacity: lightOpacity * 0.3,
              filter: 'blur(24px)', // nhỏ vừa đủ để không loang ngược lên hai bên thân đèn
            }}
          />
        )}

        <div className="relative z-10 flex flex-col items-center w-full">
          {/* ĐÈN INOX + ÁNH SÁNG. Ánh sáng vẽ PHÍA SAU thân đèn (z-0), bắt đầu
              ngay đáy vành inox -> phần trên bị thân đèn che, chỉ thấy ánh sáng
              tràn ra từ dưới mép đèn. */}
          <div className="relative w-full flex flex-col items-center">
            {isLit && (
              <>
                {/* Chùm sáng hình nón: làm mờ ở lớp NGOÀI để mép mềm (blur rồi
                    clip-path cùng 1 lớp sẽ bị cắt sắc cạnh) */}
                <div
                  className="absolute inset-x-0 bottom-0 z-0 pointer-events-none"
                  style={{ top: `${LAMP_BOTTOM_PX}px`, filter: `blur(${BEAM_BLUR_PX}px)` }}
                >
                  <div
                    className="w-full h-full transition-all duration-300"
                    style={{
                      clipPath: `polygon(calc(50% - ${BEAM_TOP_HALF_PX}px) 0%, calc(50% + ${BEAM_TOP_HALF_PX}px) 0%, calc(50% + ${BEAM_BOTTOM_HALF_PX}px) 100%, calc(50% - ${BEAM_BOTTOM_HALF_PX}px) 100%)`,
                      background: `linear-gradient(to bottom, ${lightColor} 0%, ${lightColor} 8%, transparent 96%)`,
                      opacity: lightOpacity * 0.75,
                    }}
                  />
                </div>
                {/* Vệt sáng mạnh tràn ra ngay dưới mép đèn */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 z-0 rounded-[50%] pointer-events-none transition-all duration-300"
                  style={{
                    top: `${LAMP_BOTTOM_PX + 2}px`,
                    width: `${BEAM_TOP_HALF_PX * 2}px`,
                    height: `${LAMP_RIM_LOW_PX - LAMP_BOTTOM_PX + 6}px`,
                    backgroundColor: lightColor,
                    opacity: Math.min(1, lightOpacity * 1.1),
                    filter: `blur(${BEAM_BLUR_PX}px)`,
                  }}
                />
                {/* Vũng sáng trên mặt nước / mặt bàn */}
                <div
                  className="absolute bottom-1 left-1/2 -translate-x-1/2 z-0 h-3 rounded-[50%] blur-md pointer-events-none transition-all duration-300"
                  style={{
                    width: `${BEAM_BOTTOM_HALF_PX * 1.7}px`,
                    backgroundColor: lightColor,
                    opacity: lightOpacity * 0.4,
                  }}
                />
              </>
            )}

            <div className="relative z-10">
              <StainlessLamp lit={isLit} color={lightColor} glow={lightOpacity} />
            </div>

            {/* Khoảng cho chùm sáng chiếu xuống */}
            <div
              className="relative z-10 w-full flex items-center justify-center pointer-events-none"
              style={{ height: `${BEAM_SPACE_PX}px` }}
            >
              {!isLampOn && <span className="text-xs text-zinc-500">Đèn đang tắt</span>}
            </div>
          </div>
        </div>
      </div>

      {/* CHỈNH MÀU: dải màu + 4 kênh + nút nhanh */}
      {children && <div className="mt-3">{children}</div>}

      {/* THÔNG TIN ĐÈN (cuối khung) */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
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
    </div>
  );
}
