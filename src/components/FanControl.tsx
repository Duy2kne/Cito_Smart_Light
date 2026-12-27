import { useEffect, useRef, useState } from 'react';
import { FAN_OVERHEAT_C } from '../utils/fanUtils';

const PRESETS = [50, 70, 85, 100];

interface FanControlProps {
  isConnected: boolean;
  /** Đèn đang chọn có nhận lệnh quạt không (firmware 1.2.0 trở lên) */
  supported: boolean;
  /** Số đèn đang chọn còn chạy firmware cũ, sẽ bỏ qua lệnh quạt */
  outdatedCount: number;
  /** Đèn đang sáng; đèn tắt thì quạt nghỉ */
  lightOn: boolean;
  fanDuty: number;
  tempC?: number;
  onSetFan: (value: number) => void;
}

export function FanControl({
  isConnected,
  supported,
  outdatedCount,
  lightOn,
  fanDuty,
  tempC,
  onSetFan,
}: FanControlProps) {
  const enabled = isConnected && supported;
  // Giá trị đang kéo; null = hiện theo đèn báo về
  const [draft, setDraft] = useState<number | null>(null);
  const timer = useRef<number | null>(null);

  const cancelPending = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setDraft(null);
  };

  useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current);
    },
    []
  );

  const send = (value: number) => {
    cancelPending();
    onSetFan(value);
  };

  // Kéo thanh trượt: gom lại, chỉ gửi khi tay dừng một chút
  const handleSlide = (value: number) => {
    setDraft(value);
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setDraft(null);
      onSetFan(value);
    }, 200);
  };

  const level = draft ?? fanDuty;
  const overheat = enabled && tempC !== undefined && tempC >= FAN_OVERHEAT_C;

  return (
    <div className="mt-4 pt-4 border-t border-zinc-200/80 dark:border-white/[0.07]">
      {!isConnected && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">Kết nối đèn để điều khiển quạt.</p>
      )}
      {isConnected && !supported && (
        <p className="text-xs text-amber-600 dark:text-amber-400">
          Đèn đang chọn cần nạp firmware 1.2.0 trở lên để điều khiển quạt.
        </p>
      )}

      {enabled && !lightOn && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Đèn đang tắt nên quạt nghỉ. Bật đèn để chỉnh tốc độ quạt.
        </p>
      )}

      {enabled && lightOn && (
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={level}
              aria-label="Tốc độ quạt"
              aria-valuetext={`${level}%`}
              onChange={(e) => handleSlide(Number(e.target.value))}
              className="flex-1 h-2 accent-cyan-600 cursor-pointer"
            />
            <span className="w-12 text-right text-sm font-bold font-mono text-zinc-900 dark:text-zinc-100">
              {level}%
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => send(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors ${
                  level === p
                    ? 'bg-cyan-600 border-cyan-600 text-white'
                    : 'border-zinc-200 dark:border-white/[0.1] text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/[0.06]'
                }`}
              >
                {p}%
              </button>
            ))}
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Quạt chạy khi đèn sáng, nghỉ khi đèn tắt. Nên để 100%.
          </p>
          {level < 100 && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Dưới 100% quạt có thể kêu hoặc không quay, và đèn sẽ nóng hơn.
            </p>
          )}
        </div>
      )}

      {overheat && (
        <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
          Đèn đang quá nóng nên quạt tự chạy 100% cho tới khi nguội.
        </p>
      )}
      {enabled && outdatedCount > 0 && (
        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
          {outdatedCount} đèn đang chọn dùng firmware cũ nên không nhận lệnh quạt.
        </p>
      )}
    </div>
  );
}
