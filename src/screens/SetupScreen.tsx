import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Settings } from '../hooks/useSettings';
import {
  ACCOUNT_NAME_MAX_LENGTH,
  ACCOUNT_NUMBER_MAX_LENGTH,
  MEMO_MAX_LENGTH,
  isValidAccountName,
  isValidAccountNumber,
  normalizeAccountName,
  normalizeAccountNumber,
  sanitizeMemo,
} from '../lib/vietqr';
import { VCB } from '../lib/vcb';

interface SetupScreenProps {
  initial?: Settings | null;
  onSave: (settings: Settings) => void;
  onBack?: () => void;
}

const inputClass =
  'mt-2 h-12 w-full rounded-2xl border border-line bg-white px-4 text-[15px] text-ink outline-none transition placeholder:text-muted/50 focus:border-vcb focus:ring-4 focus:ring-vcb/10';

export function SetupScreen({ initial, onSave, onBack }: SetupScreenProps) {
  const [accountNumber, setAccountNumber] = useState(initial?.accountNumber ?? '');
  const [accountName, setAccountName] = useState(initial?.accountName ?? '');
  const [defaultMemo, setDefaultMemo] = useState(initial?.defaultMemo ?? '');
  const [error, setError] = useState<string | null>(null);

  const namePreview = normalizeAccountName(accountName);
  const memoPreview = sanitizeMemo(defaultMemo);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const account = normalizeAccountNumber(accountNumber);
    if (!isValidAccountNumber(account)) {
      setError('Số tài khoản cần 3–25 chữ số hoặc chữ cái, không có khoảng trắng.');
      return;
    }

    const name = normalizeAccountName(accountName);
    if (!isValidAccountName(name)) {
      setError('Tên chủ tài khoản cần 5–50 ký tự, viết không dấu.');
      return;
    }

    setError(null);
    onSave({
      accountNumber: account,
      accountName: name,
      defaultMemo: memoPreview,
    });
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col px-5 pt-5 pb-[calc(env(safe-area-inset-bottom)+24px)]">
      <header className="flex h-10 items-center justify-between">
        <img src={VCB.logo} alt="Vietcombank" className="h-6 w-auto" />
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="rounded-full px-3 py-2 text-sm font-medium text-muted transition active:bg-white"
          >
            Đóng
          </button>
        ) : (
          <span className="w-10" aria-hidden="true" />
        )}
      </header>

      <div className="mt-9">
        <h1 className="text-[26px] font-semibold leading-tight tracking-tight">
          {initial ? 'Tài khoản nhận tiền' : 'Thiết lập nhận tiền'}
        </h1>
        <p className="mt-2 max-w-[36ch] text-sm leading-6 text-muted">
          Thông tin chỉ lưu trên thiết bị này. Mã QR được tạo ngay trên máy, không gửi lên mạng.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 flex flex-1 flex-col">
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-vcb-50 text-[11px] font-bold tracking-wide text-vcb">
              VCB
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Vietcombank</span>
              <span className="block text-xs text-muted">Ngân hàng nhận tiền · BIN {VCB.bin}</span>
            </span>
            <span className="ml-auto shrink-0 rounded-full bg-vcb-50 px-2.5 py-1 text-[11px] font-medium text-vcb">
              Cố định
            </span>
          </div>

          <div>
            <label htmlFor="account-number" className="text-sm font-medium">
              Số tài khoản
            </label>
            <input
              id="account-number"
              value={accountNumber}
              onChange={(event) => {
                setAccountNumber(event.target.value);
                setError(null);
              }}
              inputMode="numeric"
              autoComplete="off"
              spellCheck={false}
              maxLength={ACCOUNT_NUMBER_MAX_LENGTH}
              placeholder="0011001234567"
              className={`${inputClass} tracking-wide`}
            />
            <p className="mt-1.5 text-xs leading-5 text-muted">
              Nhập đúng số tài khoản, giữ nguyên số 0 ở đầu.
            </p>
          </div>

          <div>
            <label htmlFor="account-name" className="text-sm font-medium">
              Tên chủ tài khoản
            </label>
            <input
              id="account-name"
              value={accountName}
              onChange={(event) => {
                setAccountName(event.target.value);
                setError(null);
              }}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={ACCOUNT_NAME_MAX_LENGTH}
              placeholder="NGUYEN VAN A"
              className={`${inputClass} uppercase`}
            />
            <p className="mt-1.5 text-xs leading-5 text-muted">
              {namePreview && namePreview !== accountName.trim()
                ? `Hiển thị: ${namePreview}`
                : 'Viết hoa, không dấu — ví dụ NGUYEN VAN A.'}
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="default-memo" className="text-sm font-medium">
                Nội dung mặc định
              </label>
              <span className="text-[11px] tabular-nums text-muted">
                {memoPreview.length}/{MEMO_MAX_LENGTH}
              </span>
            </div>
            <input
              id="default-memo"
              value={defaultMemo}
              onChange={(event) => {
                setDefaultMemo(event.target.value.slice(0, MEMO_MAX_LENGTH));
                setError(null);
              }}
              autoComplete="off"
              spellCheck={false}
              maxLength={MEMO_MAX_LENGTH}
              placeholder="Chuyen tien"
              className={inputClass}
            />
            <p className="mt-1.5 truncate text-xs leading-5 text-muted">
              {memoPreview && memoPreview !== defaultMemo.trim()
                ? `Gửi đi: ${memoPreview}`
                : 'Có thể để trống. Dấu tiếng Việt sẽ được bỏ tự động.'}
            </p>
          </div>
        </div>

        <div className="mt-auto pt-7">
          {error && (
            <p role="alert" className="mb-3 rounded-2xl bg-red-50 px-4 py-3 text-sm leading-5 text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="h-14 w-full rounded-2xl bg-vcb text-base font-semibold text-white shadow-[0_12px_28px_-10px_rgba(0,123,63,0.55)] transition active:scale-[0.995] active:bg-vcb-dark"
          >
            {initial ? 'Lưu thay đổi' : 'Lưu và bắt đầu'}
          </button>

          <p className="mt-3 text-center text-[11px] leading-5 text-muted">
            Không có dữ liệu nào được gửi lên máy chủ.
          </p>
        </div>
      </form>
    </main>
  );
}
