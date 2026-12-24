import { useEffect, useState } from 'react';
import { WifiStatus } from '../types';
import { Cpu, Copy, ExternalLink, KeyRound, Power, Timer, Users } from 'lucide-react';

interface FirmwarePortalPanelProps {
  wifiStatus: WifiStatus | null;
  isConnected: boolean;
  onOpen: (key: string) => void;
  onClose: () => void;
}

/**
 * Chế độ nạp nhanh cho KỸ THUẬT VIÊN: đèn phát Wi-Fi riêng (mật khẩu ngẫu nhiên),
 * máy nạp vào http://192.168.4.1 chọn tệp .bin (~20 giây/đèn). Đèn tự đóng sau 5 phút.
 */
export function FirmwarePortalPanel({ wifiStatus, isConnected, onOpen, onClose }: FirmwarePortalPanelProps) {
  const ota = wifiStatus?.ota;
  const isOn = ota?.on === 1;
  const needKey = ota?.key === 1;
  const [key, setKey] = useState('');
  const [left, setLeft] = useState(0);
  const [copied, setCopied] = useState('');

  // Đếm ngược tại chỗ, đồng bộ lại mỗi khi đèn gửi trạng thái mới
  useEffect(() => {
    setLeft(ota?.left ?? 0);
    if (!isOn) return;
    const t = window.setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [ota?.left, isOn]);

  // Firmware cũ không có chế độ này -> ẩn hẳn
  if (!isConnected || !ota) return null;

  const copy = async (label: string, text?: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(''), 1500);
    } catch {
      // trình duyệt chặn clipboard -> bỏ qua
    }
  };

  const mm = String(Math.floor(left / 60)).padStart(1, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <details className="backdrop-blur-xl bg-white/70 dark:bg-zinc-900/60 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] shadow-lg shadow-zinc-900/5 dark:shadow-2xl dark:shadow-black/40 group">
      <summary className="cursor-pointer list-none p-5 sm:p-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-violet-500" />
          <h2 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
            Nạp Firmware (Kỹ Thuật Viên)
          </h2>
          {isOn && (
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/30 font-semibold">
              ĐANG MỞ
            </span>
          )}
        </div>
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          bản {wifiStatus?.fw || '?'}
        </span>
      </summary>

      <div className="px-5 sm:px-6 pb-6 space-y-4 text-xs text-zinc-600 dark:text-zinc-300">
        {!isOn ? (
          <>
            <p>
              Đèn sẽ phát mạng Wi-Fi riêng trong 5 phút để nạp tệp <code>.bin</code> qua trình duyệt
              (~20 giây/đèn). Bình thường đèn không phát mạng này.
            </p>
            {needKey && (
              <label className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-zinc-400" />
                <input
                  type="password"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="Mã kỹ thuật viên"
                  className="flex-1 px-3 py-2 rounded-xl bg-zinc-100 dark:bg-white/[0.06] border border-zinc-200/80 dark:border-white/[0.08] outline-none"
                />
              </label>
            )}
            {ota.st === 3 && ota.err && <p className="text-rose-500 font-semibold">✖ {ota.err}</p>}
            <button
              onClick={() => onOpen(key)}
              disabled={needKey && !key}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-40 cursor-pointer active:scale-95 transition-all"
            >
              <Power className="w-4 h-4" /> Mở chế độ nạp firmware
            </button>

          </>
        ) : (
          <>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>
                Vào cài đặt Wi-Fi của điện thoại/laptop, chọn mạng:
                <button
                  onClick={() => copy('ssid', ota.ssid)}
                  className="ml-1 font-mono font-bold text-zinc-900 dark:text-white inline-flex items-center gap-1"
                >
                  {ota.ssid} <Copy className="w-3 h-3" />
                </button>
              </li>
              <li>
                Mật khẩu:
                <button
                  onClick={() => copy('pass', ota.pass)}
                  className="ml-1 font-mono text-base font-bold tracking-widest text-violet-600 dark:text-violet-300 inline-flex items-center gap-1"
                >
                  {ota.pass} <Copy className="w-3 h-3" />
                </button>
                {copied && <span className="ml-2 text-emerald-500">đã chép</span>}
              </li>
              <li>
                Máy báo "không có Internet" → chọn <b>vẫn giữ kết nối</b>, rồi mở trình duyệt vào{' '}
                <a
                  href={`http://${ota.ip || '192.168.4.1'}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono font-bold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1"
                >
                  {ota.ip || '192.168.4.1'} <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>Chọn tệp .bin → Bắt đầu nạp. Đèn tự khởi động lại khi xong.</li>
            </ol>

            <div className="flex flex-wrap items-center gap-3 font-mono">
              <span className="inline-flex items-center gap-1">
                <Timer className="w-3.5 h-3.5" /> tự đóng sau {mm}:{ss}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> {ota.clients ?? 0} máy đang vào
              </span>
              {ota.st === 1 && <span className="text-amber-500">đang nhận tệp {ota.pct}%</span>}
              {ota.st === 2 && <span className="text-emerald-500">nạp xong, đèn đang khởi động lại</span>}
              {ota.st === 3 && ota.err && <span className="text-rose-500">✖ {ota.err}</span>}
            </div>

            <button
              onClick={onClose}
              className="w-full px-4 py-2 rounded-xl text-sm font-semibold bg-zinc-100 hover:bg-zinc-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] border border-zinc-200/80 dark:border-white/[0.08] cursor-pointer active:scale-95 transition-all"
            >
              Đóng chế độ nạp
            </button>
          </>
        )}
      </div>
    </details>
  );
}
