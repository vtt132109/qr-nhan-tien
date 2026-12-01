import { useCallback, useEffect, useState } from 'react';
import type { Settings } from '../hooks/useSettings';
import { useWakeLock } from '../hooks/useWakeLock';
import { formatVnd } from '../lib/format';
import { VCB } from '../lib/vcb';
import { QrCanvas } from '../components/QrCanvas';
import { Toast } from '../components/Toast';
import { CloseIcon, CopyIcon, LockIcon } from '../components/icons';

interface QrScreenProps {
  settings: Settings;
  payload: string;
  amount: number | null;
  memo: string;
  onClose: () => void;
}

interface InfoRowProps {
  label: string;
  value: string;
  onCopy?: () => void;
  last?: boolean;
}

function InfoRow({ label, value, onCopy, last = false }: InfoRowProps) {
  return (
    <div
      className={`flex items-center justify-between gap-3 py-2.5 ${
        last ? '' : 'border-b border-line/70'
      }`}
    >
      <span className="shrink-0 text-xs text-muted">{label}</span>
      <span className="flex min-w-0 items-center gap-1">
        <span className="truncate text-sm font-medium" title={value}>
          {value}
        </span>
        {onCopy && (
          <button
            type="button"
            onClick={onCopy}
            aria-label="Sao chép số tài khoản"
            className="shrink-0 rounded-lg p-1.5 text-vcb transition active:bg-vcb-50"
          >
            <CopyIcon />
          </button>
        )}
      </span>
    </div>
  );
}

export function QrScreen({ settings, payload, amount, memo, onClose }: QrScreenProps) {
  useWakeLock(true);

  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const copyAccountNumber = async () => {
    if (!navigator.clipboard) {
      setToast('Thiết bị không hỗ trợ sao chép');
      return;
    }
    try {
      await navigator.clipboard.writeText(settings.accountNumber);
      setToast('Đã sao chép số tài khoản');
    } catch {
      setToast('Không sao chép được');
    }
  };

  const amountText = amount === null ? 'Không cố định' : formatVnd(amount);
  const amountSize =
    amount === null
      ? 'text-[30px]'
      : amountText.length > 16
        ? 'text-[26px]'
        : amountText.length > 12
          ? 'text-[32px]'
          : 'text-[38px]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mã QR nhận tiền Vietcombank"
      className="fixed inset-0 z-50 overflow-y-auto bg-white"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-5 pt-4 pb-[calc(env(safe-area-inset-bottom)+18px)]">
        <header className="relative flex h-10 items-center justify-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng và xoá mã QR"
            className="absolute left-0 grid size-10 place-items-center rounded-full bg-canvas text-ink transition active:scale-95"
          >
            <CloseIcon />
          </button>
          <img src={VCB.logo} alt="Vietcombank" className="h-5 w-auto" />
        </header>

        <div className="mt-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Số tiền</p>
          <p className={`mt-1.5 font-semibold leading-tight tracking-tight ${amountSize}`}>
            {amountText}
          </p>
          {amount === null && (
            <p className="mt-1 text-xs text-muted">Người chuyển tự nhập số tiền</p>
          )}
        </div>

        <div className="qr-enter mx-auto mt-5 w-full max-w-[300px] rounded-[26px] border border-line bg-white p-3 shadow-[0_18px_50px_-26px_rgba(16,32,26,0.45)]">
          <QrCanvas value={payload} />
        </div>

        <p className="mt-3 text-center text-xs text-muted">Mở app ngân hàng bất kỳ và quét mã</p>

        <div className="mt-5 rounded-2xl border border-line bg-canvas/60 px-4 py-1">
          <InfoRow label="Ngân hàng" value="Vietcombank" />
          <InfoRow
            label="Số tài khoản"
            value={settings.accountNumber}
            onCopy={() => void copyAccountNumber()}
          />
          <InfoRow label="Chủ tài khoản" value={settings.accountName} />
          <InfoRow label="Nội dung" value={memo || '—'} last />
        </div>

        <p className="mt-4 flex items-start justify-center gap-1.5 px-3 text-center text-[11px] leading-5 text-muted">
          <span className="mt-0.5 shrink-0">
            <LockIcon />
          </span>
          Mã QR sẽ biến mất khỏi ứng dụng khi bạn đóng.
        </p>
      </div>

      {toast && <Toast message={toast} onClose={closeToast} />}
    </div>
  );
}
