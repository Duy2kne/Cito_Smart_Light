import { useEffect, useRef, useState } from 'react';
import { Fan } from 'lucide-react';
import { FAN_OVERHEAT_C } from '../utils/fanUtils';

const PRESETS = [20, 30, 50, 100];

interface FanControlProps {
  isConnected: boolean;
  /** Đèn đang chọn có nhận lệnh quạt không (firmware 1.2.0 trở lên) */
  supported: boolean;
  /** Số đèn đang chọn còn chạy firmware cũ, sẽ bỏ qua lệnh quạt */
  outdatedCount: number;
  manual: boolean;
  fanDuty: number;
  /** Mức quạt nếu để tự động, tính theo độ sáng hiện tại */
  autoLevel: number;
  tempC?: number;
  onSetFan: (value: 'auto' | number) => void;
}

export function FanControl({
  isConnected,
  supported,
  outdatedCount,
  manual,
  fanDuty,
  autoLevel,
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

  const send = (value: 'auto' | number) => {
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

  const modeClass = (active: boolean) =>
    `px-3 py-2 rounded-lg text-xs font-semibold transition-colors disabled:cursor-not-allowed ${
      active
        ? 'bg-cyan-600 text-white shadow-xs'
        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-white/[0.06]'
    }`;

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-2xl backdrop-blur-lg bg-zinc-50/80 dark:bg-zinc-950/40 border border-zinc-200/80 dark:border-white/[0.07] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
          <Fan className="w-3.5 h-3.5 text-cyan-500" />
          Điều Khiển Quạt
        </h3>
        <div
          role="group"
          aria-label="Chế độ quạt"
          className={`flex gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-white/[0.04] border border-zinc-200/80 dark:border-white/[0.07] ${
            enabled ? '' : 'opacity-50'
          }`}
        >
          <button
            type="button"
            disabled={!enabled}
            aria-pressed={enabled && !manual}
            onClick={() => send('auto')}
            className={modeClass(enabled && !manual)}
          >
            Tự động
          </button>
          <button
            type="button"
            disabled={!enabled}
            aria-pressed={enabled && manual}
            onClick={() => {
              // Đang nghỉ (đèn tắt) thì bắt đầu ở 20%, tránh vô tình đặt quạt tắt hẳn
              if (!manual) send(fanDuty || 20);
            }}
            className={modeClass(enabled && manual)}
          >
            Chỉnh tay
          </button>
        </div>
      </div>

      {!isConnected && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">Kết nối đèn để điều khiển quạt.</p>
      )}
      {isConnected && !supported && (
        <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
          Đèn đang chọn cần nạp firmware 1.2.0 trở lên để điều khiển quạt.
        </p>
      )}

      {enabled && !manual && (
        <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
          Quạt chạy theo độ sáng: đèn đến 50% → quạt 20%, 51–80% → 30%, 81–100% → 50%. Đèn tắt thì quạt nghỉ.
        </p>
      )}

      {enabled && manual && (
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={level}
              aria-label="Mức quạt"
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
            Quạt giữ mức này cả khi đèn tắt hoặc mất điện rồi có lại.
          </p>
          {level < autoLevel && (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Thấp hơn mức tự động ({autoLevel}%), đèn có thể nóng hơn bình thường.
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
