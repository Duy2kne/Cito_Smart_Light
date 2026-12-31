import { SunMedium } from 'lucide-react';
import {
  LIGHT_LEVELS,
  LIGHT_MODES,
  LightLevel,
  LightMix,
  findLightMode,
  getLightMix,
  nearestLightLevel,
} from '../utils/lightModes';
import { getLampLight } from '../utils/colorUtils';

interface LightModePickerProps extends LightMix {
  bri: number;
  power: number;
  onSelect: (mix: LightMix) => void;
}

/** Phím 50% / 80% / 100% và 5 chế độ màu, giống remote */
export function LightModePicker({ r, g, b, cw, bri, power, onSelect }: LightModePickerProps) {
  const found = findLightMode({ r, g, b, cw });
  const isOn = power === 1;
  // Độ sáng tổng đang dưới 100% thì ánh sáng thật không còn đúng mức trong bảng
  const activeLevel = isOn && found && bri === 100 ? found.level : null;
  const activeMode = isOn && found ? found.mode : null;

  // Mức khác: giữ chế độ màu. Bấm lại mức đang dùng: sang chế độ kế tiếp.
  const handleLevel = (level: LightLevel) => {
    const mode = found?.mode ?? 0;
    onSelect(getLightMix(level, activeLevel === level ? (mode + 1) % LIGHT_MODES.length : mode));
  };

  const handleMode = (mode: number) => {
    const level = found?.level ?? nearestLightLevel((Math.max(r, g, b, cw) * bri) / 100);
    onSelect(getLightMix(level, mode));
  };

  const btn =
    'flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl text-[11px] font-bold whitespace-nowrap border transition-all cursor-pointer active:scale-95 ';
  const idle =
    'bg-white/90 dark:bg-zinc-900/90 text-zinc-700 dark:text-zinc-300 border-zinc-200/80 dark:border-white/[0.08]';

  return (
    <div className="space-y-1.5 p-2 rounded-xl bg-amber-500/10 border border-amber-500/30">
      <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">Mức sáng & chế độ màu</p>
      <div className="grid grid-cols-3 gap-1.5">
        {LIGHT_LEVELS.map((level) => (
          <button
            key={level}
            id={`light-level-${level}`}
            type="button"
            aria-pressed={activeLevel === level}
            onClick={() => handleLevel(level)}
            className={btn + (activeLevel === level ? 'bg-amber-500 text-white border-amber-500' : idle)}
            title={`Mức sáng ${level}% (bấm lại để đổi chế độ màu)`}
          >
            <SunMedium className="w-3.5 h-3.5" />
            {level}%
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
        {LIGHT_MODES.map(({ name }, mode) => {
          const mix = getLightMix(100, mode);
          return (
            <button
              key={name}
              id={`light-mode-${mode}`}
              type="button"
              aria-pressed={activeMode === mode}
              onClick={() => handleMode(mode)}
              className={
                btn +
                // Tên dài nhất nằm cuối: trên điện thoại chiếm luôn ô trống bên cạnh
                'last:col-span-2 sm:last:col-span-1 ' +
                (activeMode === mode ? 'bg-cyan-600 text-white border-cyan-600' : idle)
              }
              title={`Chế độ màu ${name}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0 border border-black/20 dark:border-white/30"
                style={{ backgroundColor: getLampLight(mix.r, mix.g, mix.b, mix.cw, 100, 1).color }}
              />
              {name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
